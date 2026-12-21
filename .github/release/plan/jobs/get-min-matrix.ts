import { getMinJobId } from './get-min-job-id.ts';

/**
 * The matrix of publish.yml that tests the targets of a family again on their oldest
 * version, each with what its own job built. It runs whatever failed among them.
 */
export function getMinMatrix(name: string, job: string): string {
    return `    ${getMinJobId(name)}:
        name: \${{ matrix.target.name }}
        needs:
            - test
            - ${name}
        if: \${{ !cancelled() && needs.test.result == 'success' }}
        strategy:
            fail-fast: false
            matrix:
                target: \${{ fromJSON(needs.test.outputs.min_matrices)['${name}'] }}
        uses: ./.github/workflows/target-${job}-min.yml
        with:
            entry: \${{ toJSON(fromJSON(needs.test.outputs.targets)[matrix.target.triple]) }}
`;
}
