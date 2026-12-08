# Ducks

@AGENTS.md

A web app that tracks the recurring things you have to *schedule* (dentist, oil change, birthdays, renewals) and reminds you before they're due. Each item is a duck. When you're on top of everything, your ducks are in a row, which is where the name and the tagline ("Get yours in a row.") come from. This is a personal portfolio project.

`README.md` has the pitch, the setup steps and the roadmap. Read it, and `AGENTS.md`, before you start work.

## How we work

- **The owner writes the core features. Claude sets up, coaches and reviews.** The owner has to be able to explain every line in an interview.
- Don't write `src/lib/schedule.ts` or other core logic for them unless they ask directly. Give hints, point at the failing test and review what they wrote.
- Claude can write boilerplate, config, tooling and deployment setup.
- The budget is about 4 hours a week, one roadmap step per week. Keep suggestions that size.
- Make the smallest change that does the job and stay in scope. Point out existing bugs you notice, but don't fix them unless asked. Don't add new ones.
- When a roadmap step is finished, tick it off in `README.md` and update "Where things stand" below.

## How to explain things

1. Start with 1–2 sentences: what changed and why it matters.
2. Show the code or a concrete before/after.
3. Tell it as a short story: problem → cause → fix.

Use short paragraphs with one idea each, and plain, direct words. Bold only the single most important takeaway. Put deeper reasoning last, under "Details", so it can be skipped.

## Where things stand (8 Dec 2026)

- Done: project setup. The app runs and shows 7 seeded items as a plain list.
- Done: Neon wiring for Postgres and Object Storage (`neon.ts`, `src/lib/storage.ts`, `/api/health`, `npm run check:neon`). Deployed and checked against Neon on 8 Dec: `/api/health` reports both services ok and the home page lists the 7 seeded items.
- Done: first push to GitHub (`trevormheath/ducks`, branch `main`) on 8 Dec.
- Done: CI (`.github/workflows/ci.yml`). It runs `npm ci`, then lint, typecheck, test and build on every push, and the first run passed.
- **Next: week 1.** The owner implements `nextDueDate()` and `getStatus()` in `src/lib/schedule.ts`. They turn the `it.todo` specs in `src/lib/schedule.test.ts` into real tests first.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at http://localhost:3000 |
| `npm test` / `npm run test:watch` | Vitest, once / on every save |
| `npm run lint` | ESLint |
| `npm run typecheck` | `next typegen`, then `tsc --noEmit` |
| `npm run build` | Production build (works without a database) |
| `npm run db:generate -- --name <change>` | New migration after editing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Reset the demo user's sample data |
| `npm run db:studio` | Browse the database |
| `npm run check:neon` | Check Postgres and Object Storage end to end with the settings in `.env.local` |
| `npx neon@latest deploy` | Apply `neon.ts` to the linked Neon branch and refresh `.env.local` |

Before calling work done, run lint, typecheck, test and build. CI runs the same four.

The owner works on Windows in PowerShell. Give commands in PowerShell form.

## Stack

Next.js 16.5 (App Router, `src/` folder), React 19, TypeScript, Tailwind 4, Postgres (Neon) through Drizzle ORM and postgres.js, Neon Object Storage through the AWS S3 client, Vitest 5, Node 24 (`.nvmrc`), GitHub Actions.

## Code map

- `src/config/site.ts`: app name and tagline.
- `src/db/schema.ts`: tables. `items` is what to keep up with. `completions` is each time something was done.
- `src/db/client.ts`: `createDb()`. `src/db/index.ts`: `getDb()`, the shared server-side connection.
- `src/lib/schedule.ts`: scheduling rules as pure functions. This is the heart of the app and the owner's code.
- `src/lib/items.ts`: data access. `src/lib/current-user.ts`: who is signed in (a placeholder for now).
- `src/lib/format.ts`: display text for schedules and dates.
- `src/lib/storage-client.ts`: `createStorage()`, the S3 client for Neon Object Storage. `src/lib/storage.ts`: `getStorage()`, the shared server-side client. No feature stores files yet.
- `src/app/api/health/route.ts`: `GET /api/health` reports whether Postgres and Object Storage answer.
- `neon.ts`: the Neon services this project uses (Postgres is always there, plus the private `uploads` bucket). `.neon` links the folder to the Neon project and is git-ignored.
- `scripts/seed.ts`: sample data. `scripts/check-neon.ts`: the end-to-end Neon check. `drizzle/`: generated SQL migrations.

## Rules of the codebase

- **Dates are calendar dates.** Due dates and done dates are `"YYYY-MM-DD"` strings (`date({ mode: "string" })`), never timestamps. Don't pass them through `new Date()` in local time.
- **There are two schedule kinds.** `fixed` repeats from `anchorDate` (birthdays, renewals). `after_last_done` counts from the latest row in `completions` (dentist, oil change).
- **Every query filters by user.** Get the id from `getCurrentUserId()`. It returns the demo user until accounts exist.
- **Server-only modules** (`src/db/index.ts`, `src/lib/items.ts`, `src/lib/current-user.ts`) import `server-only`. Scripts use `createDb()` from `src/db/client.ts` instead.
- **Schema changes go through migrations.** Edit `schema.ts`, run `db:generate` and commit the SQL. Never edit a migration that has already been applied.
- **Column names** are snake_case in SQL and camelCase in code. `casing: "snake_case"` is set in both `drizzle.config.ts` and `createDb()`.
- **Two connection strings.** The app uses `DATABASE_URL` (pooled). Migrations use `DATABASE_URL_UNPOOLED` (direct), set in `drizzle.config.ts`. `postgres.js` runs with `prepare: false` because of the pooler.
- **Neon settings come from `neon deploy`.** It writes `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and the four `AWS_*` storage variables into `.env.local`. Change services in `neon.ts`, not in the Neon console.
- **Storage keys go in Postgres, files go in the bucket.** When a feature stores a file, save its bucket key in a column and read it through `getStorage()`.
- **Secrets** live in `.env.local`, which git ignores. Never commit it or print what's in it.
- Tests sit next to the code as `*.test.ts`.

## Next.js 16 notes

This Next.js is newer than most training data. `AGENTS.md` says to read the bundled docs in `node_modules/next/dist/docs/` before writing Next.js code. Do that.

- `cacheComponents` and `partialPrefetching` are on in `next.config.ts`. Pages are prerendered, so anything read per request has to sit inside `<Suspense>`.
- Call `await io()` (from `next/cache`) before a database read in a Server Component. `ItemList` in `src/app/page.tsx` shows the pattern. It keeps the database out of the build, so CI can build with no `DATABASE_URL`.
- Changes to data will be Server Actions. Check the user and validate the input inside every action.
- `next dev` writes `AGENTS.md` and puts it back if it's deleted. Commit it as it is.
- `next-env.d.ts` is generated and git-ignored. `npm run typecheck` creates it again.

## Product decisions

- **Web app first.** The owner has an iPhone and a Windows PC but no Mac. Phone notifications can come later through a home-screen web app.
- **Positive tone.** The app is about being on top of things. Avoid guilt: no sad or dying ducks and no punishing streak resets.
- **The duck theme starts small.** Step one is the row itself: one duck per item, in line when it's on track, drifting when it's due soon and wandered off when it's overdue. Marking it done brings it back. Ducklings that grow with on-time streaks are a later idea, and `completions` already holds the history that needs.
- **Calendar:** v1 is an `.ics` feed people subscribe to, not two-way sync.
- **Reminders:** v1 is one email a day.

## Still open

- A Feb 29 anchor in a non-leap year: Feb 28 or Mar 1? The owner decides in week 1.
- Does a missed fixed date, such as a registration renewal, stay overdue until it's marked done? Birthdays probably shouldn't. The owner decides in week 1.
- The auth library (accounts step) and the email provider (reminder step) aren't chosen.
- Hosting is planned as Vercel plus Neon and isn't set up yet.
- Database driver on Vercel: Neon's guidance is `pg` (node-postgres) with `attachDatabasePool` from `@vercel/functions`. The app uses postgres.js today. Decide at the deploy step.
- `/api/health` is public and touches the database on every call. Don't point an uptime pinger at it on the Free plan, or the database never sleeps.

## Renaming the app

The name appears in `src/config/site.ts`, in `"name"` in `package.json` (run `npm install` afterwards to update the lockfile), in the titles of `README.md` and this file, and in the folder and GitHub repo names.
