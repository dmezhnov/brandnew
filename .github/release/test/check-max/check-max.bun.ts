// Fails unless the tests of a target run on the version that README names as its newest.
// Usage: bun .github/release/test/check-max/check-max.bun.ts <entry as JSON>
//   The entry is that of the target in the output of plan.bun.ts. A Linux gnu target is
//   checked by its own tests (tests/platform.rs), which know the glibc they run on.

import type { Entry } from '../../plan/config/entry.ts';
import { checkVersion } from './check-version.ts';

/** Reads the entry and checks the system of its target. */
async function main(): Promise<void> {
    const [json]: string[] = Bun.argv.slice(2);

    if (!json) throw new Error('usage: check-max.bun.ts <entry as JSON>');

    console.log(await checkVersion(JSON.parse(json) as Entry));
}

if (import.meta.main) await main();
