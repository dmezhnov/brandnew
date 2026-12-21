import type { Family } from '../config/family.ts';

/** The oldest version as README names it: min_name for the min of the family, else min itself. */
export function getMinName(min: string, family: Family): string {
    return min === family.min ? (family.min_name ?? min) : min;
}
