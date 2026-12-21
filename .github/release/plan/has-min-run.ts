import type { Family } from './config/family.ts';
import type { Target } from './config/target.ts';
import { getMin } from './settings/get-min.ts';

/** Whether the tests of the target run a second time, on an oldest version that is not the newest one. */
export function hasMinRun(t: Target, family: Family): boolean {
    return !['max', 'static', family.vm?.release].includes(getMin(t, family));
}
