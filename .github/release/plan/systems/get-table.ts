import type { Row } from './row.ts';

/** The rows as a Markdown table, its columns aligned as mise format does; "-" = only the newest version is tested. */
export function getTable(rows: Row[]): string {
    const cells: string[][] = [
        ['System', 'Architectures', 'Oldest tested', 'Newest tested'],
        ...rows.map((r) => [
            r.system,
            r.archs.join(', '),
            r.oldest === r.newest ? '-' : r.oldest,
            r.newest,
        ]),
    ];
    const widths: number[] = [0, 1, 2, 3].map((i) =>
        Math.max(...cells.map((line) => line[i]?.length ?? 0)),
    );
    const lines: string[] = cells.map(
        (line) =>
            `| ${line.map((cell, i) => cell.padEnd(widths[i] ?? 0)).join(' | ')} |\n`,
    );
    const rule: string = `| ${widths.map((width) => '-'.repeat(width)).join(' | ')} |\n`;

    return [lines[0], rule, ...lines.slice(1)].join('');
}
