/** The matrix of publish.yml that calls the workflow for every target of a family. */
export function getJob(name: string, job: string): string {
    return `    ${name}:
        name: \${{ matrix.target.name }}
        needs: test
        strategy:
            fail-fast: false
            matrix:
                target: \${{ fromJSON(needs.test.outputs.matrices)['${name}'] }}
        uses: ./.github/workflows/target-${job}.yml
        with:
            entry: \${{ toJSON(fromJSON(needs.test.outputs.targets)[matrix.target.triple]) }}
            version: \${{ needs.test.outputs.version }}
`;
}
