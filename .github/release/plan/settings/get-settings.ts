import type { Entry } from '../config/entry.ts';
import type { Family } from '../config/family.ts';
import { getBuiltFor } from './get-built-for.ts';
import { getGuest } from './get-guest.ts';
import { getLibcImage } from './get-libc-image.ts';
import { getLibs } from './get-libs.ts';
import { getMin } from './get-min.ts';
import { getMsys2Env } from './get-msys2-env.ts';
import { getOldImage } from './get-old-image.ts';
import { getPinned } from './get-pinned.ts';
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
): Promise<Omit<Entry, 'os' | 'arch'>> {
    const runner = t.runner ?? family.runner;
    const min = getMin(t, family);

    return {
        triple: t.triple,
        tier: t.tier,
        runner,
        min,
        built_for: getBuiltFor(t, min),
        libs: getLibs(t.family, family),
        dt_flags_1: (family.dt_flags_1 ?? []).join(','),
        old_image: getOldImage(t, family),
        msys2: getMsys2Env(t, runner),
        zig_sibling: getZigSibling(t, targets),
        zig_target: getZigTarget(t, min),
        test_runner: await testRunner(t),
        vm: getGuest(t, family),
        toolchain_image: getToolchainImage(t, family),
        sysroot_image: getPinned(t, 'sysroot_image'),
        static_link: t.static_link ?? false,
        libc_image: getLibcImage(t),
    };
}
