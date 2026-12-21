import type { SgNode } from '@ast-grep/napi';
import type { Edit } from './edit.ts';
import { getBlankLine } from './get-blank-line.ts';
import { getRustKind } from './get-rust-kind.ts';
import { getStatements } from './get-statements.ts';

/** The lines to insert or remove between the statements of a block. */
export function getEdits(body: SgNode, lines: string[]): Edit[] {
    const statements = getStatements(body);
    const kinds = statements.map((n, i) =>
        getRustKind(n, i === statements.length - 1),
    );

    return statements.slice(1).flatMap((below, i): Edit[] => {
        const [aboveKind, belowKind] = [kinds[i], kinds[i + 1]];
        const start = (statements[i]?.range().end.line ?? 0) + 1;
        const between = lines.slice(start, below.range().start.line);
        const blanks = between.flatMap((l, j) => (l.trim() ? [] : [start + j]));

        if (!aboveKind || !belowKind) return [];

        const rule = getBlankLine(aboveKind, belowKind);

        if (rule === 'required' && !blanks.length)
            return [{ insertAbove: start }];
        else if (rule === 'forbidden' && blanks.length === between.length)
            return blanks.map((line) => ({ remove: line }));
        else return [];
    });
}
