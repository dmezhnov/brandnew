import type { Cfg } from './cfg.ts';
import { checkJobs } from './check-jobs.ts';
import { checkUnique } from './check-unique.ts';
import type { Entry } from './config/entry.ts';
import type { Family } from './config/family.ts';
import { getFamily } from './get-family.ts';
import { getSettings } from './settings/get-settings.ts';
import type { Target } from './config/target.ts';

/**
 * Pure apart from `cfg`: groups targets by the job of their family and fills the runner and expected platform.
 */
export async function plan(
    targets: Target[],
    families: Record<string, Family>,
    cfg: Cfg,
): Promise<Record<string, Entry[]>> {
    checkJobs(families);
    checkUnique(targets);

    const out: Record<string, Entry[]> = Object.fromEntries(
        Object.values(families).map((f) => [f.job, []]),
    );

    for (const t of targets) {
        const family = getFamily(t, families);
        const settings = await getSettings(t, family, targets);

        if (family.paused) continue; // after the checks: a paused target stays valid
        (out[family.job] ??= []).push({
            ...settings,
            ...(await cfg(t.triple)),
        });
    }

    return out;
}
