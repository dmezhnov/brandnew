import type { Teed } from '../../common/teed.ts';
import { fetchRoot } from '../chroot/fetch-root.ts';
import { getAnyvmArgs } from '../get-anyvm-args.ts';
import { runAnyvm } from '../run-anyvm.ts';
import { stopQemu } from '../stop-qemu.ts';
import type { Vm } from '../vm.ts';
import type { Downgrade } from './downgrade.ts';
import { getDowngradeScript } from './get-downgrade-script.ts';

/**
 * Starts the newer guest in dataDir, writes the sets over its system and stops it; anyvm then
 * starts the changed disk. A stuck guest is left to the caller. share: a new directory for the
 * files the guest gets; limitMs: see runAnyvm; anyvm: the program, which the tests replace.
 */
export async function downgradeGuest(
    vm: Vm,
    { from, sets }: Downgrade,
    share: string,
    dataDir: string,
    limitMs: number,
    anyvm = 'anyvm',
): Promise<Teed> {
    for (const [i, set] of sets.entries())
        await fetchRoot(set, `${share}/set${i}.tar.xz`);

    await Bun.write(`${share}/run.sh`, getDowngradeScript(vm.os, sets.length));

    const result: Teed = await runAnyvm(
        [anyvm, ...getAnyvmArgs(vm, share, dataDir, false)],
        dataDir,
        limitMs,
    );

    if (result.isStuck) return result;

    await stopQemu(dataDir, 'TERM');

    if (result.code !== 0)
        throw new Error(
            `${vm.os} ${from} was not made ${vm.release} (anyvm exit ${result.code})`,
        );

    return result;
}
