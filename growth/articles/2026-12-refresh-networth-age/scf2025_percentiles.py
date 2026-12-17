"""Build app/src/data/net-worth-by-age-2025.json from the Fed's public SCF 2025 extract.

Input: SCFP2025.csv from https://www.federalreserve.gov/econres/files/scfp2025excel.zip
(the summary extract published with "Changes in U.S. Family Finances from 2022 to 2025",
October 9, 2026). Run: python3 scf2025_percentiles.py SCFP2025.csv out.json

Method: each of the five implicates is weighted with WGT; a weighted percentile
(midpoint rule, linear interpolation) is computed per implicate and the five results
are averaged, the Fed's recommended treatment of multiple imputation. Values are
2025 dollars, rounded to the nearest $100. Age is the age of the reference person.
"""
import json
import sys

import numpy as np
import pandas as pd

d = pd.read_csv(sys.argv[1]).copy()
d["imp"] = d.Y1 % 10
QS = np.arange(1, 100) / 100


def wq(x, w, q):
    o = np.argsort(x)
    x, w = x[o], w[o]
    c = (np.cumsum(w) - 0.5 * w) / w.sum()
    return np.interp(q, c, x)


def over(sub, fn):
    return np.mean([fn(sub[sub.imp == i]) for i in range(1, 6)], axis=0)


def grid(sub):
    return [int(round(v, -2)) for v in over(sub, lambda t: wq(t.NETWORTH.values.astype(float), t.WGT.values, QS))]


def share(sub, mask):
    return round(float(over(sub, lambda t: t.WGT[mask(t)].sum() / t.WGT.sum())), 3)


def median(sub):
    return int(round(float(over(sub, lambda t: wq(t.NETWORTH.values.astype(float), t.WGT.values, 0.5))), -2))


groups = {"all": (0, 200), "<35": (0, 34), "35-44": (35, 44), "45-54": (45, 54), "55-64": (55, 64), "65-74": (65, 74), "75+": (75, 200)}
five = {"18-24": (0, 24), "25-29": (25, 29), "30-34": (30, 34), "35-39": (35, 39), "40-44": (40, 44), "45-49": (45, 49), "50-54": (50, 54), "55-59": (55, 59), "60-64": (60, 64), "65-69": (65, 69), "70-74": (70, 74), "75-79": (75, 79), "80+": (80, 200)}
out = {"groups": {}, "fiveYear": {}}
for name, (lo, hi) in groups.items():
    s = d[(d.AGE >= lo) & (d.AGE <= hi)]
    own, rent = s[s.HOUSECL == 1], s[s.HOUSECL != 1]
    out["groups"][name] = {
        "minAge": lo, "maxAge": hi,
        "sample": int(s.YY1.nunique()),
        "households": round(float(s.WGT.sum()) / 1e6, 1),
        "mean": int(round(float(over(s, lambda t: np.average(t.NETWORTH, weights=t.WGT))), -2)),
        "all": grid(s), "owner": grid(own), "renter": grid(rent),
        "ownerSample": int(own.YY1.nunique()), "renterSample": int(rent.YY1.nunique()),
        "ownRate": share(s, lambda t: t.HOUSECL == 1),
        "negativeShare": share(s, lambda t: t.NETWORTH < 0),
        "millionShare": share(s, lambda t: t.NETWORTH >= 1e6),
        "ownerMedian": median(own), "renterMedian": median(rent),
    }
for name, (lo, hi) in five.items():
    s = d[(d.AGE >= lo) & (d.AGE <= hi)]
    g = grid(s)
    out["fiveYear"][name] = {"sample": int(s.YY1.nunique()), "p25": g[24], "p50": g[49], "p75": g[74], "p90": g[89]}
json.dump(out, open(sys.argv[2], "w"), separators=(",", ":"))
