import { getMinJobId } from './get-min-job-id.ts';

/**
 * The job of publish.yml that tests the targets of a family again on min_iso, in one VM. It
 * runs whatever failed among them. A matrix of one, since the graph of a run names only
 * matrices by their id.
 */
export function getMinJob(name: string, min: string): string {
    const run: string = `fromJSON(needs.test.outputs.min_runs)['${name}']`;

    return `    ${getMinJobId(name)}:
        name: Windows \${{ matrix.min }}
        needs:
            - test
            - ${name}
        if: \${{ !cancelled() && needs.test.result == 'success' }}
        strategy:
            matrix:
                min: [${min}]
        uses: ./.github/workflows/${getMinJobId(name)}.yml
        with:
            iso: \${{ toJSON(${run}.iso) }}
            min: \${{ matrix.min }}
            triples: \${{ ${run}.triples }}
            version: \${{ needs.test.outputs.version }}
`;
}
