import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analyticsConsentRequired,
  initialAnalyticsChoice,
} from "../src/lib/analytics-preferences";
test("opt-in regions never invent cookie consent", () => {
  assert.equal(initialAnalyticsChoice(null, false), null);
  assert.equal(initialAnalyticsChoice("invalid", false), null);
  assert.equal(initialAnalyticsChoice(null, false, true), null);
  assert.equal(initialAnalyticsChoice("granted", false), "granted");
});
test("opt-out regions measure by default", () => {
  assert.equal(initialAnalyticsChoice(null, false, false), "granted");
  assert.equal(initialAnalyticsChoice("invalid", false, false), "granted");
});
test("previous opt-outs and browser privacy signals override analytics", () => {
  assert.equal(initialAnalyticsChoice("denied", false), "denied");
  assert.equal(initialAnalyticsChoice("denied", false, false), "denied");
  assert.equal(initialAnalyticsChoice("granted", true), "denied");
  assert.equal(initialAnalyticsChoice(null, true), "denied");
  assert.equal(initialAnalyticsChoice(null, true, false), "denied");
});
test("country detection", () => {
  assert.equal(analyticsConsentRequired("US"), false);
  assert.equal(analyticsConsentRequired("ca"), false);
  assert.equal(analyticsConsentRequired("DE"), true);
  assert.equal(analyticsConsentRequired("GB"), true);
  assert.equal(analyticsConsentRequired(null), true);
  assert.equal(analyticsConsentRequired(""), true);
});
