import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';

/**
 * The image with the target's linker and sysroot, pinned by digest: a target of a family
 * with vm has either it or sysroot_image; a Linux gnu target may have it, instead of zig;
 * rejected elsewhere.
 */
export function getToolchainImage(t: Target, family: Family): string {
    if (family.vm && t.sysroot_image) {
        if (t.toolchain_image)
            throw new Error(
                `${t.triple}: toolchain_image and sysroot_image exclude each other`,
            );

        return '';
    } else if (
        family.vm ||
        (t.toolchain_image && /-linux-gnu[^-]*$/.test(t.triple))
    ) {
        if (!/^\S+:\S+@sha256:[0-9a-f]{64}$/.test(t.toolchain_image ?? ''))
            throw new Error(
                `${t.triple}: requires toolchain_image, <image>:<tag>@sha256:<digest>`,
            );

        return t.toolchain_image ?? '';
    } else if (t.toolchain_image) {
        throw new Error(
            `${t.triple}: toolchain_image set, but family "${t.family}" has no vm and it is no Linux gnu target`,
        );
    } else {
        return '';
    }
}
