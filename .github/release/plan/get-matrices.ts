import type { Target } from './config/target.ts';
import { getJobName } from './jobs/get-job-name.ts';
import type { MatrixTarget } from './matrix-target.ts';

/** The matrix of every family that has one of these targets. */
export function getMatrices(targets: Target[]): Record<string, MatrixTarget[]> {
    const matrices: Record<string, MatrixTarget[]> = {};
    const names: Set<string> = new Set();

    for (const { triple, family } of targets) {
        const name: string = getJobName(triple);

        if (names.has(name))
            throw new Error(
                `${triple}: another target has the job name ${name}`,
            );

        names.add(name);
        (matrices[family] ??= []).push({ triple, name });
    }

    return matrices;
}
