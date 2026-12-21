import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { checkPinned } from './check-pinned.ts';
import { getMin } from './get-min.ts';

/**
 * The installation disk of the target's min, on which its tests run again; null when its
 * family has none or the target runs on the newest version only.
 */
export function getMinIso(t: Target, family: Family): VmRoot | null {
    if (!family.min_iso) return null;

    const min: string = getMin(t, family);

    if (min === 'max') return null;

    if (min !== family.min)
        throw new Error(
            `${t.triple}: min_iso of its family has "${family.min}", not "${min}"`,
        );

    return checkPinned(t.triple, 'min_iso', family.min_iso);
}
