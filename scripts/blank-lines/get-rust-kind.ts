import type { SgNode } from '@ast-grep/napi';
import { isMultiline } from './is-multiline.ts';
import type { Kind } from './kind.ts';
import { RUST_BLOCKS } from './rust-blocks.ts';

/**
 * The kind of a statement, which decides the blank lines around it; null for an item,
 * which is not checked.
 */
export function getRustKind(node: SgNode, isLast: boolean): Kind | null {
    const type: string = String(node.kind());
    const isStatement: boolean = type === 'expression_statement';
    const expression: SgNode = isStatement ? (node.child(0) ?? node) : node;

    if (type === 'use_declaration') return 'use';
    else if (type === 'let_declaration')
        return node.text().startsWith('let _ =') ? 'plain' : 'declaration';
    else if (type === 'const_item' || type === 'static_item')
        return 'declaration';
    else if (type.endsWith('_item')) return null;
    else if (RUST_BLOCKS.has(String(expression.kind())) && isMultiline(node))
        return 'block';
    else if (expression.kind() === 'return_expression') return 'result';
    else if (isLast && !isStatement) return 'result';
    else return 'plain';
}
