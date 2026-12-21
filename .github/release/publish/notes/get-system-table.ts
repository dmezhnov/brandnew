import { getArchiveName } from '../package/get-archive-name.ts';
import { COLUMN_ORDER } from './column-order.ts';
import { getArchName } from './get-arch-name.ts';
import { getArchRank } from './get-arch-rank.ts';
import { getColumn } from './get-column.ts';

/**
 * The archives of one system as a Markdown table: a row for each architecture, a column for
 * each C library or toolchain. url: where the files of the release are.
 */
export function getSystemTable(
    triples: string[],
    version: string,
    url: string,
): string {
    const rows: Map<string, Map<string, string>> = new Map<
        string,
        Map<string, string>
    >();

    for (const triple of triples) {
        const { dir, file }: { dir: string; file: string } = getArchiveName(
            triple,
            version,
        );
        const arch: string = getArchName(triple);
        const column: string = getColumn(triple);
        const row: Map<string, string> =
            rows.get(arch) ?? new Map<string, string>();

        // Two links in one cell could not be told apart.
        if (row.has(column))
            throw new Error(`${triple}: ${arch}, ${column} is taken`);

        row.set(column, `[${file.slice(dir.length)}](${url}/${file})`);
        rows.set(arch, row);
    }

    const columns: string[] = COLUMN_ORDER.filter((column) =>
        [...rows.values()].some((row) => row.has(column)),
    );
    const archs: string[] = [...rows.keys()].sort(
        (a, b) => getArchRank(a) - getArchRank(b) || a.localeCompare(b, 'en'),
    );

    return [
        ['Architecture', ...columns],
        ['---', ...columns.map(() => '---')],
        ...archs.map((arch) => [
            arch,
            ...columns.map((column) => rows.get(arch)?.get(column) ?? '-'),
        ]),
    ]
        .map((cells) => `| ${cells.join(' | ')} |\n`)
        .join('');
}
