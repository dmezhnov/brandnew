import { checkGuestMin } from './check-guest-min.ts';
import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';

/** The oldest OS version the target's tests run on: its own min, else its family's. */
export function getMin(t: Target, family: Family): string {
    const min: string | undefined = t.min ?? family.min;

    if (!min)
        throw new Error(
            `${t.triple}: has no min, the oldest OS version its tests run on`,
        );

    if (/-linux-gnu[^-]*$/.test(t.triple) && !/^glibc \d+\.\d+$/.test(min))
        throw new Error(`${t.triple}: needs min = "glibc <version>"`);

    if (/-linux-musl[^-]*$/.test(t.triple) && min !== 'static')
        throw new Error(`${t.triple}: needs min = "static"`);

    if (family.vm && min !== 'max') checkGuestMin(t, min, family.vm.release);
    return min;
}
