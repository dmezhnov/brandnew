import type { Target } from '../config/target.ts';

/** A tier 2 target of the family; fields override the defaults. */
export const getTarget = (
    family: string,
    fields: Partial<Target> = {},
): Target => ({
    triple: 'a',
    tier: 2,
    family,
    ...fields,
});
