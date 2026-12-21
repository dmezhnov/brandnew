import rust from '@ast-grep/lang-rust';
import { parse, registerDynamicLanguage, type SgNode } from '@ast-grep/napi';

registerDynamicLanguage({ rust });

/** The syntax tree of Rust source; a syntax error is thrown with its line. */
export function parseSource(text: string): SgNode {
    const root: SgNode = parse('rust', text).root();
    const error: SgNode | null = root.find({ rule: { kind: 'ERROR' } });

    if (error)
        throw new Error(`syntax error in line ${error.range().start.line + 1}`);

    return root;
}
