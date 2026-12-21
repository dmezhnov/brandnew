import type { Finding } from './finding.ts';
import { getFileStem } from './get-file-stem.ts';
import type { Item } from './item.ts';

/** The findings of a file that holds one item. */
export function getItemFindings(items: Item[], stem: string): Finding[] {
    const misplaced: Item[] = items.filter(
        ({ name }) => getFileStem(name) !== stem,
    );

    if (!misplaced.length && items.every(({ isImpl }) => isImpl))
        return [{ line: 1, message: `no item named like ${stem}.rs` }];

    return misplaced.map(({ line, name }) => ({
        line,
        message: `${name} belongs in ${getFileStem(name)}.rs: one item per file, named like the file`,
    }));
}
