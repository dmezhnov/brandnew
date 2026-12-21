import { isNewer } from '../../common/is-newer.ts';
import type { Target } from '../config/target.ts';
import { getReleaseNumbers } from './get-release-numbers.ts';

/** Throws when min is no release of the guest OS or newer than the guest. */
export function checkGuestMin(t: Target, min: string, release: string): void {
    const oldest: number[] | null = getReleaseNumbers(min);

    if (!oldest) throw new Error(`${t.triple}: min "${min}" is not a release`);

    if (isNewer(oldest, getReleaseNumbers(release) ?? []))
        throw new Error(
            `${t.triple}: min ${min} is newer than the guest, ${release}`,
        );
}
