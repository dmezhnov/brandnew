import type { Family } from './config/family.ts';
import type { Target } from './config/target.ts';

/** The family of a target; an unknown one is an error. */
export function getFamily(t: Target, families: Record<string, Family>): Family {
    const family: Family | undefined = families[t.family];

    if (!family)
        throw new Error(
            `${t.triple}: unknown family "${t.family}" (add [family.${t.family}])`,
        );

    return family;
}
