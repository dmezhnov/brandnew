import type { Entry } from '../config/entry.ts';
import { plan } from '../plan.ts';
import type { Target } from '../config/target.ts';
import { fakeCfg } from './fake-cfg.ts';
import { families } from './families.ts';

/** The matrix entries of all jobs. */
export async function getEntries(...targets: Target[]): Promise<Entry[]> {
    return Object.values(await plan(targets, families, fakeCfg)).flat();
}
