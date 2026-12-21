import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Vm } from '../../test/vm-tests/vm.ts';
import type { Entry } from '../config/entry.ts';
import type { Family } from '../config/family.ts';
import { addQemu } from './add-qemu.ts';
import { getBuiltFor } from './get-built-for.ts';
import { getGuest } from './get-guest.ts';
import { getLibcImage } from './get-libc-image.ts';
import { getLibs } from './get-libs.ts';
import { getLinkMin } from './get-link-min.ts';
import { getGlibcs } from './get-glibcs.ts';
import { getMax } from './get-max.ts';
import { getMin } from './get-min.ts';
import { getMinIso } from './get-min-iso.ts';
import { getMinLibs } from './get-min-libs.ts';
import { getMinRunner } from './get-min-runner.ts';
import { getMsys2Env } from './get-msys2-env.ts';
import { getOldImage } from './get-old-image.ts';
import { getOldRunner } from './get-old-runner.ts';
import { getOldVm } from './get-old-vm.ts';
import { getPinned } from './get-pinned.ts';
import { getRustflags } from './get-rustflags.ts';
import { getToolchainImage } from './get-toolchain-image.ts';
import { getZigSibling } from './get-zig-sibling.ts';
import { getZigTarget } from './get-zig-target.ts';
import type { Target } from '../config/target.ts';
import { testRunner } from './test-runner.ts';

/** The checked entry of a target, without its platform. */
export async function getSettings(
    t: Target,
    family: Family,
    targets: Target[],
    qemus: Record<string, VmRoot>,
): Promise<Omit<Entry, 'os' | 'arch'>> {
    const runner: string = t.runner ?? family.runner;
    const min: string = getMin(t, family);
    const max: string = getMax(t, family, min);
    const vm: Vm | null = getGuest(t, family);
    const second: {
        old_image: string;
        min_libs: VmRoot[];
        test_runner: string;
    } = {
        old_image: getOldImage(t, family),
        min_libs: getMinLibs(t, min),
        test_runner: await testRunner(t),
    };

    return {
        triple: t.triple,
        tier: t.tier,
        runner,
        min,
        max,
        glibcs: getGlibcs(min, max),
        built_for: getBuiltFor(t, min),
        min_runner: getMinRunner(t, min, runner),
        min_iso: getMinIso(t, family),
        libs: getLibs(t.family, family),
        dt_flags_1: (family.dt_flags_1 ?? []).join(','),
        ...second,
        old_runner: getOldRunner(second),
        msys2: getMsys2Env(t, runner),
        zig_sibling: getZigSibling(t, targets),
        zig_target: getZigTarget(t, min),
        rustflags: getRustflags(t.triple, min),
        vm: addQemu(t.triple, vm, qemus),
        old_vm: addQemu(t.triple, getOldVm(t, family, min, vm), qemus),
        toolchain_image: getToolchainImage(t, family),
        sysroot_image: getPinned(t, 'sysroot_image'),
        static_link: t.static_link ?? false,
        thread_name: t.thread_name ?? false,
        link_min: getLinkMin(t),
        libc_image: getLibcImage(t),
    };
}
