import { Suspense } from "react";
import { io } from "next/cache";
import { site } from "@/config/site";
import { describeSchedule } from "@/lib/format";
import { listItems } from "@/lib/items";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight">{site.name}</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">{site.tagline}</p>
      </header>

      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <ItemList />
      </Suspense>
    </main>
  );
}

async function ItemList() {
  // Reads the database on every request, so keep it out of the build-time prerender.
  await io();
  const items = await listItems();

  if (items.length === 0) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        Nothing here yet. Run <code className="font-mono text-sm">npm run db:seed</code> to add
        sample items.
      </p>
    );
  }

  // TODO (week 2): group these into Overdue / Due soon / Later using src/lib/schedule.ts.
  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {items.map((item) => (
        <li key={item.id} className="flex items-baseline justify-between gap-4 py-3">
          <span className="font-medium">{item.name}</span>
          <span className="text-right text-sm text-zinc-500">{describeSchedule(item)}</span>
        </li>
      ))}
    </ul>
  );
}
