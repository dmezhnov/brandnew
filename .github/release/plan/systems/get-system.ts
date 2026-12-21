import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { getMax } from '../settings/get-max.ts';
import { getMin } from '../settings/get-min.ts';
import { getMinName } from './get-min-name.ts';
import type { Row } from './row.ts';

/** The system of a target as README names it, with the oldest and the newest version the tests run on. */
export function getSystem(t: Target, family: Family): Omit<Row, 'archs'> {
    const min: string = getMin(t, family);
    const newest: string = getMax(t, family, min) || family.vm?.release || '';

    if (min.startsWith('glibc ')) {
        return {
            system: `${family.name} (glibc)`,
            oldest: min.replace('glibc ', ''),
            newest: newest.replace('glibc ', ''),
        };
    } else if (min === 'static') {
        return { system: `${family.name} (musl)`, oldest: '-', newest: '-' };
    } else if (!newest) {
        throw new Error(`${t.triple}: needs max`);
    } else {
        return {
            system: family.name,
            oldest: min === 'max' ? newest : getMinName(min, family),
            newest,
        };
    }
}
