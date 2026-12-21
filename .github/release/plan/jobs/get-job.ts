import { getJobName } from './get-job-name.ts';

/** The job of publish.yml that calls the workflow of a target. */
export function getJob(triple: string, job: string): string {
    return `    ${triple}:
        name: ${getJobName(triple)}
        needs: test
        uses: ./.github/workflows/target-${job}.yml
        with:
            entry: \${{ toJSON(fromJSON(needs.test.outputs.targets)['${triple}']) }}
            version: \${{ needs.test.outputs.version }}
`;
}
