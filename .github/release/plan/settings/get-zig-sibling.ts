import type { Target } from '../config/target.ts';

/**
 * The target's zig_sibling: another target of the same family that is itself built
 * without zig, so the action supports it.
 */
export function getZigSibling(t: Target, targets: Target[]): string {
    if (!t.zig_sibling) return '';

    const sibling = targets.find((o) => o.triple === t.zig_sibling);

    if (!sibling || sibling.family !== t.family || sibling.zig_sibling)
        throw new Error(
            `${t.triple}: zig_sibling "${t.zig_sibling}" is not a target of family "${t.family}" built without zig`,
        );

    return t.zig_sibling;
}
