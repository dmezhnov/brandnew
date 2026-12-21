import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { getMinIso } from '../settings/get-min-iso.ts';
import { getMinJobId } from './get-min-job-id.ts';
import { getNeeds } from './get-needs.ts';

/**
 * The job of publish.yml that tests the targets of a family again on min_iso, or "" when it
 * has none. It needs every target of the family, so that GitHub draws them as one card, and
 * runs whatever failed among them.
 */
export function getMinJob(
    name: string,
    family: Family,
    targets: Target[],
): string {
    const triples: string[] = targets
        .filter((t) => getMinIso(t, family))
        .map(({ triple }) => triple);
    const iso: VmRoot | undefined = family.min_iso;

    if (!iso || !triples.length) return '';
    return `    ${getMinJobId(name)}:
        name: ${family.title} ${family.min}
        needs:
            - test
${getNeeds(targets.map(({ triple }) => triple))}        if: \${{ !cancelled() && needs.test.result == 'success' }}
        uses: ./.github/workflows/${getMinJobId(name)}.yml
        with:
            iso: \${{ toJSON(fromJSON(needs.test.outputs.targets)['${triples[0]}'].min_iso) }}
            min: ${family.min}
            triples: ${triples.join(' ')}
            version: \${{ needs.test.outputs.version }}
`;
}
