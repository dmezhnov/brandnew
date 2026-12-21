import type { VmRoot } from '../test/vm-tests/vm-root.ts';
import type { Cfg } from './cfg.ts';
import { checkJobs } from './check-jobs.ts';
import { checkUnique } from './check-unique.ts';
import type { Entry } from './config/entry.ts';
import type { Family } from './config/family.ts';
import { getFamily } from './get-family.ts';
import { getSettings } from './settings/get-settings.ts';
import type { Target } from './config/target.ts';

/**
 * Pure apart from `cfg`: the settings of every target by its triple, with the runner and expected platform.
 */
export async function plan(
    targets: Target[],
    families: Record<string, Family>,
    cfg: Cfg,
    qemus: Record<string, VmRoot> = {},
): Promise<Record<string, Entry>> {
    checkJobs(families);
    checkUnique(targets);

    const out: Record<string, Entry> = {};

    for (const t of targets) {
        const family: Family = getFamily(t, families);
        const settings: Omit<Entry, 'os' | 'arch'> = await getSettings(
            t,
            family,
            targets,
            qemus,
        );

        if (family.paused) continue; // after the checks: a paused target stays valid
        out[t.triple] = { ...settings, ...(await cfg(t.triple)) };
    }

    return out;
}
