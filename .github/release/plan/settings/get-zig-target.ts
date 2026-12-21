import type { Target } from '../config/target.ts';

/**
 * The --target of cargo-zigbuild. Zig links every gnu target, for the glibc of its min,
 * except one with a toolchain_image; another target only when it has a zig_sibling.
 */
export function getZigTarget(t: Target, min: string): string {
    const [, glibc]: RegExpMatchArray | [] = min.match(/^glibc (.+)$/) ?? [];

    if (t.toolchain_image) return '';
    if (glibc) return `${t.triple}.${glibc}`;
    return t.zig_sibling ? t.triple : '';
}
