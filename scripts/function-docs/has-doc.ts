import type { SgNode } from '@ast-grep/napi';
import { isDoc } from './is-doc.ts';

/** Whether a doc comment with text stands above a function; attributes may come between. */
export function hasDoc(fn: SgNode): boolean {
    const above: SgNode | null = fn.prev();

    if (!above) return false;
    else if (isDoc(above, 'outer')) return true;
    else if (
        /^(attribute_item|line_comment|block_comment)$/.test(
            String(above.kind()),
        )
    )
        return hasDoc(above);
    else return false;
}
