# Ducks

*Get yours in a row.*

Ducks keeps track of the things you have to schedule, like dentist visits, oil changes, birthdays and renewals, and reminds you before they're due. Every item is a duck. Stay on top of things and your ducks stay in a row.

**Status:** work in progress. See the [roadmap](#roadmap).

## Why

Most to-do apps track what to *do today*. Ducks tracks what you need to *schedule*, based on how long it's been since you last did it. That way things like "dentist every 6 months" don't quietly slip by.

## Planned for v1

- Items that repeat on a fixed date (birthdays, renewals) or a set time after you last did them (dentist, oil change)
- A home screen sorted into overdue, due soon and later
- A "done" button that updates the next due date
- A duck for every item: ducks that are on track line up, and overdue ones wander off until you mark them done
- A daily reminder email
- A calendar feed you can subscribe to in Google or Apple Calendar

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + TypeScript
- Tailwind CSS
- Postgres + [Drizzle ORM](https://orm.drizzle.team)
- [Neon](https://neon.com) for Postgres and file storage, declared in `neon.ts`
- Vitest for tests, GitHub Actions for CI

## Run it locally

You need [Node.js](https://nodejs.org) 24 or newer (the LTS version) and a free [Neon](https://neon.com) account.

1. Install packages:
   ```powershell
   npm install
   ```
2. Sign in to Neon and link this folder to a Neon project. It opens your browser:
   ```powershell
   npx neon@latest login
   npx neon@latest link
   ```
3. Set up what `neon.ts` declares. This creates the storage bucket and writes the connection settings into `.env.local`:
   ```powershell
   npx neon@latest deploy
   ```
4. Create the tables and add sample data:
   ```powershell
   npm run db:migrate
   npm run db:seed
   ```
5. Check both services, then start the app and open http://localhost:3000:
   ```powershell
   npm run check:neon
   npm run dev
   ```

Using another Postgres host? Copy `.env.example` to `.env.local` and set `DATABASE_URL` yourself. The app runs without file storage, which nothing uses yet.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` / `npm run test:watch` | Run the tests once / on every save |
| `npm run lint` / `npm run typecheck` | Check code style / types |
| `npm run db:generate` | Create a migration after you change `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to the database |
| `npm run db:seed` | Reset the demo data |
| `npm run db:studio` | Browse the database in your browser |
| `npm run check:neon` | Check that Postgres and file storage both work |

## Project structure

```
src/
  app/            pages (Next.js App Router) and /api/health
  config/site.ts  app name and tagline
  db/             database schema and connection
  lib/            app logic: scheduling rules, data access, formatting, file storage
scripts/          sample data and the Neon check
drizzle/          generated SQL migrations
neon.ts           which Neon services the project uses
```

## Design decisions

- **Calendar dates, not timestamps.** Due dates are stored as plain dates ("2026-12-07"). A birthday has no time zone, and this avoids off-by-one-day bugs.
- **History instead of a "last done" field.** Each time you do something is a row in `completions`, so the app can show history and recalculate due dates.
- **Rules enforced in the database too.** Check constraints block bad data, such as a fixed-date item with no date.
- **Ready for accounts.** Every item has a `userId`, and all queries go through `getCurrentUserId()`, so adding sign-in later changes one function.

## Roadmap

Planned at about 4 hours a week.

- [x] Project setup: Next.js, Postgres, Drizzle, tests, CI
- [ ] Week 1: Scheduling rules in `src/lib/schedule.ts`, test-first (specs are in `schedule.test.ts`)
- [ ] Week 2: Home screen grouped into Overdue / Due soon / Later
- [ ] Week 3: Add and edit items (form, Server Actions, validation)
- [ ] Week 4: "Done" button and history for each item
- [ ] Week 5: Deploy (Vercel + Neon) and add a live demo link here
- [ ] Week 6: The duck row: one duck per item, in line when it's on track and wandering off when it's overdue
- [ ] Week 7: Accounts, with a one-click demo login
- [ ] Week 8: Calendar feed (.ics) you can subscribe to
- [ ] Week 9: Daily reminder email
- [ ] Week 10: Polish: screenshots, empty states, mobile layout

Later ideas: ducklings that grow up as you keep an item on time, shopping and to-do lists, phone notifications from the home screen app, car reminders by mileage, sharing with a partner.
