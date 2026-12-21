import type { Family } from '../config/family.ts';
import { getNeeds } from './get-needs.ts';

/**
 * The job of publish.yml that stands for a family: green when all these jobs passed,
 * skipped otherwise. The release needs only it, so GitHub draws a card per family.
 */
export function getSummary(
    name: string,
    family: Family,
    jobs: string[],
): string {
    return `    ${name}:
        name: ${family.title}
        needs:
${getNeeds(jobs)}        uses: ./.github/workflows/family.yml
`;
}
