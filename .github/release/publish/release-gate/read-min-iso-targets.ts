import type { Config } from '../../plan/config/config.ts';
import { readConfig } from '../../plan/config/read-config.ts';
import { getFamily } from '../../plan/get-family.ts';
import { getMinIso } from '../../plan/settings/get-min-iso.ts';

/** The triples whose tests must have passed on min_iso too. */
export async function readMinIsoTargets(): Promise<string[]> {
    const { target, family }: Config = await readConfig();

    return target
        .filter((t) => getMinIso(t, getFamily(t, family)))
        .map(({ triple }) => triple);
}
