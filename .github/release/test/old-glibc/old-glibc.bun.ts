// Makes the root directory in which the tests of a Linux gnu target run on the glibc of
// its min, the oldest one: nothing but the packages of its min_libs, /dev and room for the
// tests, so no newer library can stand in.
// Usage: bun .github/release/test/old-glibc/old-glibc.bun.ts <entry as JSON>
//   The entry is that of the target in the output of plan.bun.ts.
//   Needs ar (binutils), tar, xz and sudo.

import type { Entry } from '../../plan/config/entry.ts';
import { getOldRoot } from './get-old-root.ts';
import { makeRoot } from './make-root.ts';

/** Reads the entry and makes the root of its target. */
async function main(): Promise<void> {
    const [json]: string[] = Bun.argv.slice(2);

    if (!json) throw new Error('usage: old-glibc.bun.ts <entry as JSON>');

    const { min, min_libs } = JSON.parse(json) as Entry;
    const root: string = getOldRoot();

    await makeRoot(root, min, min_libs);
    console.log(`${root}: ${min}`);
}

if (import.meta.main) await main();
