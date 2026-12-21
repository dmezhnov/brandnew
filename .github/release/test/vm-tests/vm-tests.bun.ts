// Builds the tests of a target and runs them in a virtual machine of its OS (AnyVM).
// Usage: bun .github/release/test/vm-tests/vm-tests.bun.ts <triple> <vm-json>
//   <vm-json>  the vm of the target's entry (plan.bun.ts): {os, release, arch, cpu, libs, root, threads}
//   BRANDNEW_SYSROOT  where the vm's libs are taken from
//   BRANDNEW_ROOT_TGZ  a local .tgz used like the vm's root (freebsd-sysroot.bun.ts), or empty
//   BUILD_STD  extra cargo flags of a Tier 3 target (-Zbuild-std), or empty
// Every test binary, new and brandnew go into one directory of the guest, where
// tests/cli.rs finds the two programs next to itself. The exit status of the guest
// is not enough on its own (Redox has no channel for it): the guest script also
// prints how many test binaries passed, and that must be all of them.

import { getAnyvmArgs } from './get-anyvm-args.ts';
import { getFailure } from '../common/get-failure.ts';
import { getGuestScript } from '../common/get-guest-script.ts';
import { GUEST_DIR } from '../common/guest-dir.ts';
import { runAnyvm } from './run-anyvm.ts';
import { stageChroot } from './chroot/stage-chroot.ts';
import { stageLibs } from './stage-libs.ts';
import { stageTests } from '../common/stage-tests.ts';
import type { Vm } from './vm.ts';

/** Runs the tests in the VM and throws when one fails. */
async function main(): Promise<void> {
    const [triple, vmJson] = Bun.argv.slice(2);

    if (!triple || !vmJson)
        throw new Error('usage: vm-tests.bun.ts <triple> <vm-json>');

    const vm = JSON.parse(vmJson) as Vm;
    const { root, share, names } = await stageTests(triple);

    await stageLibs(vm.libs, share);
    await Bun.write(
        `${share}/run.sh`,
        getGuestScript(names, GUEST_DIR, vm.threads),
    );

    const chroot = await stageChroot(vm, share);
    const dataDir = `${root}/vm`;
    const { code, out } = await runAnyvm(
        ['anyvm', ...getAnyvmArgs(vm, share, dataDir, chroot)],
        dataDir,
    );
    const why = getFailure(code, out, names.length);

    if (why) throw new Error(`${triple} on ${vm.os} ${vm.release}: ${why}`);
}

if (import.meta.main) await main();
