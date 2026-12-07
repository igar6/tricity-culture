// Szybka diagnostyka: czy parsery nadal działają na aktualnych stronach.
// Użycie: npm run check
import { REGION_SOURCES } from '../src/aggregate.js';
import { todayWarsaw } from '../src/util.js';

const noCache = { get: () => null, set: () => {} };
let failed = false;

async function check(name, fn) {
  try {
    const ev = await fn();
    const dates = ev.map((e) => e.date).sort();
    const status = ev.length ? 'OK ' : 'PUSTO';
    if (!ev.length) failed = true;
    console.log(`${status} ${name.padEnd(28)} ${String(ev.length).padStart(4)} wydarzeń  ${dates[0] ?? ''} .. ${dates.at(-1) ?? ''}`);
  } catch (err) {
    failed = true;
    console.log(`BŁĄD ${name.padEnd(27)} ${err.message}`);
  }
}

// every registered source of every region; trojmiasto.pl (day list) is read for today in Gdynia.
// Sources shared by both regions (the ticket sites) are read per region with that region's towns.
for (const [region, sources] of Object.entries(REGION_SOURCES)) {
  console.log(`--- ${region}`);
  for (const s of sources) {
    const name = s.source.fetchRange ? `${s.name} (Gdynia, dziś)` : s.name;
    await check(`${name}`, () => (s.source.fetchRange ? s.source.fetchRange([todayWarsaw()], ['gdynia'], noCache) : s.source.fetchAll(region)));
  }
}
process.exit(failed ? 1 : 0);
