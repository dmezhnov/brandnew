import { putBetween } from '../../common/put-between.ts';
import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { getRows } from './get-rows.ts';
import { getTable } from './get-table.ts';

/** The text of README.md with the table of the systems brandnew is tested on. */
export function putSystems(
    readme: string,
    targets: Target[],
    families: Record<string, Family>,
): string {
    return putBetween(
        readme,
        'systems',
        `\n${getTable(getRows(targets, families))}\n`,
    );
}
