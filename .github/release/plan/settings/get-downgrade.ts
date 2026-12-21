import { isNewer } from '../../common/is-newer.ts';
import type { Downgrade } from '../../test/vm-tests/downgrade/downgrade.ts';
import { checkPinned } from './check-pinned.ts';
import { getReleaseNumbers } from './get-release-numbers.ts';

/** The checked min_vm.downgrade of a target: from a newer release to min, by at least one set. */
export function getDowngrade(
    triple: string,
    min: string,
    { from, sets }: Downgrade,
): Downgrade {
    if (!isNewer(getReleaseNumbers(from) ?? [], getReleaseNumbers(min) ?? []))
        throw new Error(
            `${triple}: min_vm.downgrade.from "${from}" is not newer than min ${min}`,
        );

    if (!sets?.length)
        throw new Error(`${triple}: min_vm.downgrade needs sets`);

    return {
        from,
        sets: sets.map((set) =>
            checkPinned(triple, 'min_vm.downgrade.sets', set),
        ),
    };
}
