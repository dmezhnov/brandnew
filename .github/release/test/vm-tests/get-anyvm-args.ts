import { GUEST_DIR } from '../common/guest-dir.ts';
import type { GuestImage } from './image/guest-image.ts';
import type { Vm } from './vm.ts';

/**
 * The arguments of anyvm for one run. tar works on every guest and keeps the
 * executable bits.
 */
export function getAnyvmArgs(
    vm: Vm,
    share: string,
    dataDir: string,
    chroot = vm.root !== null,
    image: GuestImage | null = null,
): string[] {
    return [
        '--os',
        vm.os,
        '--release',
        vm.downgrade?.from ?? vm.release,
        '--arch',
        vm.arch,
        ...(vm.cpus ? ['--cpu', String(vm.cpus)] : []),
        ...(vm.cpu ? ['--cpu-type', vm.cpu] : []),
        ...(image ? ['--qcow2', image.disk, '--seed', image.seed] : []),
        '--data-dir',
        dataDir,
        '--loopback-only',
        // Otherwise a local run opens the guest's screen in the browser.
        '--vnc',
        'off',
        '--sync',
        'tar',
        '-v',
        `${share}:${GUEST_DIR}`,
        '--',
        `sh ${GUEST_DIR}/${chroot ? 'chroot.sh' : 'run.sh'}`,
    ];
}
