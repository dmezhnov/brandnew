import type { SgNode } from '@ast-grep/napi';
import type { Finding } from '../one-item/finding.ts';
import { hasDoc } from './has-doc.ts';

/** The functions of a Rust source, methods and tests included, that have no doc comment. */
export function getFunctionFindings(root: SgNode): Finding[] {
    return root
        .findAll({
            rule: {
                any: [
                    { kind: 'function_item' },
                    { kind: 'function_signature_item' },
                ],
            },
        })
        .filter((f) => !hasDoc(f))
        .map((f) => ({
            line: f.range().start.line + 1,
            message: `${f.field('name')?.text()} needs a doc comment (///): editors show it on hover`,
        }));
}
