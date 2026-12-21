import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { getJob } from './get-job.ts';
import { getMinJobId } from './get-min-job-id.ts';
import { getMinJob } from './get-min-job.ts';
import { getSummary } from './get-summary.ts';

/** The jobs of a family: its targets, their run on min_iso, if any, and the summary. */
export function getFamilyJobs(
    name: string,
    family: Family,
    targets: Target[],
): string[] {
    const triples: string[] = targets.map(({ triple }) => triple);
    const min: string = getMinJob(name, family, targets);

    return [
        ...triples.map((triple) => getJob(triple, family.job)),
        ...(min ? [min] : []),
        getSummary(
            name,
            family,
            min ? [...triples, getMinJobId(name)] : triples,
        ),
    ];
}
