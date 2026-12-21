import type { Target } from '../config/target.ts';

/**
 * The target's zig_sibling: another target of the same family that the CI action
 * supports, so one without a sibling of its own.
 */
export function getZigSibling(t: Target, targets: Target[]): string {
    if (!t.zig_sibling) return '';

    const sibling: Target | undefined = targets.find(
        (o) => o.triple === t.zig_sibling,
    );

    if (!sibling || sibling.family !== t.family || sibling.zig_sibling)
        throw new Error(
            `${t.triple}: zig_sibling "${t.zig_sibling}" is not a target of family "${t.family}" without a zig_sibling`,
        );

    return t.zig_sibling;
}
