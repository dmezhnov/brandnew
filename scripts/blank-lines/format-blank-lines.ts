import type { Edit } from './edit.ts';
import { getEdits } from './get-edits.ts';
import { parseSource } from './parse-source.ts';

/** Rust source with the blank lines between the statements of every block corrected. */
export function formatBlankLines(text: string): string {
    const lines: string[] = text.split('\n');
    const edits: Edit[] = parseSource(text)
        .findAll({ rule: { kind: 'block' } })
        .flatMap((body) => getEdits(body, lines));
    const inserted: Set<number> = new Set(
        edits.map((e) => ('insertAbove' in e ? e.insertAbove : -1)),
    );
    const removed: Set<number> = new Set(
        edits.map((e) => ('remove' in e ? e.remove : -1)),
    );

    return lines
        .flatMap((line, i) => {
            if (removed.has(i)) return [];
            else if (inserted.has(i)) return ['', line];
            else return [line];
        })
        .join('\n');
}
