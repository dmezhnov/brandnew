import type { Target } from '../config/target.ts';

/**
 * The --target of cargo-zigbuild for a target with a zig_sibling: a gnu target must
 * name its zig_glibc, any other target has none.
 */
export function getZigTarget(t: Target): string {
    const gnu = /-gnu[^-]*$/.test(t.triple);

    if (t.zig_glibc !== undefined && !(t.zig_sibling && gnu)) {
        throw new Error(
            `${t.triple}: zig_glibc is for gnu targets with zig_sibling`,
        );
    } else if (!t.zig_sibling) {
        return '';
    } else if (!gnu) {
        return t.triple;
    } else if (/^\d+\.\d+$/.test(t.zig_glibc ?? '')) {
        return `${t.triple}.${t.zig_glibc}`;
    } else {
        throw new Error(
            `${t.triple}: a gnu target with zig_sibling needs zig_glibc, e.g. "2.17"`,
        );
    }
}
