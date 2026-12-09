# Visionary Talks: instructions for Claude

Client project. Editorial site rebuilt as a Next.js + Payload CMS app in `app/`.
Start with `README.md`, then `app/docs/SETUP.md` and `app/docs/ACCEPTANCE.md` for state.

## Content workflows (Who Owns, Leaders, AI watchlist)

@AGENTS.md

## Next.js version note

@app/AGENTS.md

## Repository layout

- `app/`: the application. Run every npm command from here (`npm ci`, `npm run dev`, `npm test`, `npm run build`, the `validate:*` scripts).
- `growth/`: research, workflows, playbooks and audits for each content type.
- `design-reference/`: the client's supplied design archive. **Read only. Never edit.**
- `IMPLEMENTATION_PLAN.md`: phases and acceptance gates.

## Git workflow (important)

Until 9 Dec 2026, each session branched from the previous session's branch, and the newest branch was promoted to production. That has stopped. `master` now holds all of that work.

- **Always start from an up-to-date `master`.** Create one branch per task (`ownership-versace-refresh`, `fix-map-card`), never `claude/project-thread-*` chains.
- Open a PR into `master`. CI ("Application validation") must pass.
- This is a client site: **merge only after Omer approves.** Vercel's Production Branch is `master`: merging to `master` is the only way to deploy production.
- **Never promote a Preview to Production and never run `vercel --prod`** from a feature branch. Before Dec 9, sessions did this, so production ran code that wasn't on `master`.
- After merging, confirm the change on the live deployment, then **delete the branch**.
- Never branch from another feature branch unless that branch is already merged.

## Environments and data

- Preview and Production use separate Neon databases and Blob stores. Never point a script at Production unless Omer asks for it in this session.
- CMS content lives in Postgres, not in git. Code changes and CMS changes are released separately: say which one a task changes.
- Secrets live in Vercel and in ignored `private/` files. Never commit or paste them.
- **This repository is public.** Write nothing into it that the client would not want published (credentials, private research, unpublished numbers).
