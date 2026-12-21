import type { SgNode } from '@ast-grep/napi';

/** Whether the node takes more than one line. */
export function isMultiline(node: SgNode): boolean {
    const { start, end } = node.range();

    return start.line !== end.line;
}
