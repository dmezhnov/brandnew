import type { SgNode } from '@ast-grep/napi';

/** The statements of a block, without its comments. */
export function getStatements(body: SgNode): SgNode[] {
    return body
        .children()
        .filter((n) => n.isNamed() && !String(n.kind()).includes('comment'));
}
