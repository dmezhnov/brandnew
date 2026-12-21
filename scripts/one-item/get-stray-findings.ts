import type { Finding } from './finding.ts';
import type { Item } from './item.ts';

/** A finding for every item of a file that may not hold them. */
export function getStrayFindings(items: Item[], holds: string): Finding[] {
    return items.map(({ line, name }) => ({
        line,
        message: `${name} needs a file of its own: this file holds only ${holds}`,
    }));
}
