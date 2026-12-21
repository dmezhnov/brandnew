import type { Release } from './release.ts';

/** What the fake gh knows; each word of `fail` makes the next call of that kind fail once. */
export type Github = { releases: Release[]; fail: string[] };
