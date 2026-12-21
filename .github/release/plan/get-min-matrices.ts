import type { Family } from './config/family.ts';
import type { Target } from './config/target.ts';
import { getFamily } from './get-family.ts';
import { hasMinRun } from './has-min-run.ts';
import { getJobName } from './jobs/get-job-name.ts';
import type { MatrixTarget } from './matrix-target.ts';
import { getMin } from './settings/get-min.ts';
import { getMinIso } from './settings/get-min-iso.ts';

/** By family the targets whose tests run again on the oldest version, each in a job of its own. */
export function getMinMatrices(
    targets: Target[],
    families: Record<string, Family>,
): Record<string, MatrixTarget[]> {
    const matrices: Record<string, MatrixTarget[]> = {};

    for (const t of targets) {
        const family: Family = getFamily(t, families);

        if (!hasMinRun(t, family) || getMinIso(t, family)) continue;

        (matrices[t.family] ??= []).push({
            triple: t.triple,
            name: `${getJobName(t.triple)} on ${getMin(t, family)}`,
        });
    }

    return matrices;
}
