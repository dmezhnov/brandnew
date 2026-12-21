import type { SgNode } from '@ast-grep/napi';

/** Whether a node is a doc comment with text: outer (///) or inner (//!). */
export function isDoc(node: SgNode, side: 'outer' | 'inner'): boolean {
    const parts = node.children();
    const marker = `${side}_doc_comment_marker`;
    const text = parts.find((p) => p.kind() === 'doc_comment')?.text() ?? '';

    return parts.some((p) => p.kind() === marker) && text.trim() !== '';
}
