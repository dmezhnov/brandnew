import type { Config } from '../../plan/config/config.ts';
import { readConfig } from '../../plan/config/read-config.ts';
import { getFamily } from '../../plan/get-family.ts';
import { hasMinRun } from '../../plan/has-min-run.ts';

/** The triples whose tests must have passed on the oldest version too. */
export async function readMinTargets(): Promise<string[]> {
    const { target, family }: Config = await readConfig();

    return target
        .filter((t) => hasMinRun(t, getFamily(t, family)))
        .map(({ triple }) => triple);
}
