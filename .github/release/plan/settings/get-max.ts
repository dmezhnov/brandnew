import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';

/** The newest OS version the target's tests run on: its own max, else its family's; '' = none is named. */
export function getMax(t: Target, family: Family, min: string): string {
    const max: string = t.max ?? family.max ?? '';

    if (max && family.vm)
        throw new Error(`${t.triple}: max set, but its family has a vm`);

    if (min === 'static') return '';

    if (min.startsWith('glibc ') && !/^glibc \d+\.\d+$/.test(max))
        throw new Error(`${t.triple}: needs max = "glibc <version>"`);

    return max;
}
