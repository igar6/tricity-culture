// Szybka diagnostyka: czy parsery nadal działają na aktualnych stronach.
// Użycie: npm run check
import { SOURCES } from '../src/aggregate.js';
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

// wszystkie zarejestrowane źródła; trojmiasto.pl (lista dni) czytamy dla dziś w Gdyni
for (const s of SOURCES) {
  const name = s.source.fetchRange ? `${s.name} (Gdynia, dziś)` : s.name;
  await check(name, () => (s.source.fetchRange ? s.source.fetchRange([todayWarsaw()], ['gdynia'], noCache) : s.source.fetchAll()));
}
process.exit(failed ? 1 : 0);
