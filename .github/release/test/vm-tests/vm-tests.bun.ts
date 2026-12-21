// Builds the tests of a target and runs them in a virtual machine of its OS (AnyVM).
// Usage: bun .github/release/test/vm-tests/vm-tests.bun.ts <triple> <vm-json> [<tests.tar.gz> <archive.tar.gz>]
//   With the packed tests (pack-tests.bun.ts) and the release archive nothing is built.
//   <vm-json>  the vm of the target's entry (plan.bun.ts): {os, release, arch, cpu, libs, root, image, downgrade, mmio, uname, qemu, console, threads}
//   BRANDNEW_SYSROOT  where the vm's libs are taken from
//   BRANDNEW_ROOT_TGZ  a local .tgz used like the vm's root (freebsd-sysroot.bun.ts), or empty
//   BUILD_STD  extra cargo flags of a Tier 3 target (-Zbuild-std), or empty
// Every test binary, new and brandnew go into one directory of the guest, where
// tests/cli.rs finds the two programs next to itself. The exit status of the guest
// is not enough on its own (Redox has no channel for it): the guest script also
// prints how many test binaries passed, and that must be all of them.

import { getFailure } from '../common/get-failure.ts';
import { getWrongRelease } from './get-wrong-release.ts';
import { getGuestScript } from '../common/get-guest-script.ts';
import { GUEST_DIR } from '../common/guest-dir.ts';
import { stageChroot } from './chroot/stage-chroot.ts';
import { stageMmioQemu } from './mmio/stage-mmio-qemu.ts';
import { getUsedPath } from './qemu/get-used-path.ts';
import { stageOwnQemu } from './qemu/stage-own-qemu.ts';
import { stageLibs } from './stage-libs.ts';
import { stagePacked } from './stage-packed.ts';
import { stageTests } from '../common/stage-tests.ts';
import { START_LIMIT_MS } from './start-limit-ms.ts';
import { startAgainWhenStuck } from './start-again-when-stuck.ts';
import { startGuest } from './start-guest.ts';
import type { Teed } from '../common/teed.ts';
import type { Vm } from './vm.ts';

/** Runs the tests in the VM and throws when one fails. */
async function main(): Promise<void> {
    const [triple, vmJson, tests, archive]: string[] = Bun.argv.slice(2);

    if (!triple || !vmJson || !tests !== !archive)
        throw new Error(
            'usage: vm-tests.bun.ts <triple> <vm-json> [<tests.tar.gz> <archive.tar.gz>]',
        );

    const vm = JSON.parse(vmJson) as Vm;
    const {
        root,
        share,
        names,
    }: { root: string; share: string; names: string[] } =
        tests && archive
            ? await stagePacked(tests, archive)
            : await stageTests(triple);

    // Packed tests bring them.
    if (!tests) await stageLibs(vm.libs, share);

    await Bun.write(
        `${share}/run.sh`,
        getGuestScript(names, GUEST_DIR, vm.threads, vm.console),
    );

    const chroot: boolean = await stageChroot(vm, share);

    if (vm.mmio) {
        await stageMmioQemu(vm.arch, `${root}/qemu`);
        Bun.env.PATH = `${root}/qemu:${Bun.env.PATH}`;
    }

    const ownQemu: string = `${root}/own-qemu`;

    if (vm.qemu) {
        await stageOwnQemu(vm.qemu, vm.arch, ownQemu);
        Bun.env.PATH = `${ownQemu}:${Bun.env.PATH}`;
    }

    const { code, out }: Teed = await startAgainWhenStuck(() =>
        startGuest(vm, root, share, chroot, START_LIMIT_MS),
    );
    const why: string =
        getFailure(code, out, names.length) ||
        (vm.uname ? getWrongRelease(out, vm.uname) : '') ||
        (vm.qemu && !(await Bun.file(getUsedPath(ownQemu)).exists())
            ? 'AnyVM did not take the QEMU of targets.toml'
            : '');

    if (why) throw new Error(`${triple} on ${vm.os} ${vm.release}: ${why}`);
}

if (import.meta.main) await main();
