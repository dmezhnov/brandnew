import { getMinJobId } from './get-min-job-id.ts';

/**
 * The job of publish.yml that tests the targets of a family again on min_iso, in one VM. It
 * runs whatever failed among them.
 */
export function getMinJob(name: string, min: string): string {
    const run: string = `fromJSON(needs.test.outputs.min_runs)['${name}']`;

    return `    ${getMinJobId(name)}:
        name: Windows ${min}
        needs:
            - test
            - ${name}
        if: \${{ !cancelled() && needs.test.result == 'success' }}
        uses: ./.github/workflows/${getMinJobId(name)}.yml
        with:
            iso: \${{ toJSON(${run}.iso) }}
            min: \${{ ${run}.min }}
            triples: \${{ ${run}.triples }}
            version: \${{ needs.test.outputs.version }}
`;
}
