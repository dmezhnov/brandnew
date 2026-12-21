import type { SgNode } from '@ast-grep/napi';
import type { Finding } from '../one-item/finding.ts';
import { isDoc } from './is-doc.ts';

/** The finding of a mod.rs or lib.rs without a doc comment of its own; other files have none. */
export function getModuleFindings(path: string, root: SgNode): Finding[] {
    if (!/(^|\/)(mod|lib)\.rs$/.test(path)) return [];
    else if (root.children().some((n) => isDoc(n, 'inner'))) return [];
    else
        return [
            {
                line: 1,
                message:
                    'the module needs a doc comment (//!): editors show it on hover',
            },
        ];
}
