import type { Teed } from '../common/teed.ts';
import { downgradeGuest } from './downgrade/downgrade-guest.ts';
import { getAnyvmArgs } from './get-anyvm-args.ts';
import { getKeyCommand } from './image/get-key-command.ts';
import type { GuestImage } from './image/guest-image.ts';
import { stageImage } from './image/stage-image.ts';
import { runAnyvm } from './run-anyvm.ts';
import { stopGuest } from './stop-guest.ts';
import type { Vm } from './vm.ts';

/**
 * Makes the disk of the guest in root, runs the script of share in it and deletes the guest.
 * limitMs: how long each start of anyvm may take until the script begins; anyvm: the program,
 * which the tests replace.
 */
export async function startGuest(
    vm: Vm,
    root: string,
    share: string,
    chroot: boolean,
    limitMs: number,
    anyvm = 'anyvm',
): Promise<Teed> {
    const dataDir: string = `${root}/vm`;

    try {
        const image: GuestImage | null = vm.image
            ? await stageImage(vm.image, dataDir)
            : null;

        if (vm.downgrade) {
            const downgraded: Teed = await downgradeGuest(
                vm,
                vm.downgrade,
                `${root}/sets`,
                dataDir,
                limitMs,
                anyvm,
            );

            if (downgraded.isStuck) return downgraded;
        }

        const cmd: string[] = [
            anyvm,
            ...getAnyvmArgs(vm, share, dataDir, chroot, image),
        ];

        return await runAnyvm(
            image ? getKeyCommand(image.key, cmd) : cmd,
            dataDir,
            limitMs,
            vm.console !== undefined,
        );
    } finally {
        await stopGuest(dataDir);
    }
}
