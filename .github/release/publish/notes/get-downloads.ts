import type { Config } from '../../plan/config/config.ts';
import { getFolded } from './get-folded.ts';
import { getSystemTable } from './get-system-table.ts';

/** The section of the release text with a link to each published archive, by system. */
export function getDownloads(
    { target, family }: Config,
    published: string[],
    version: string,
    url: string,
): string {
    const known: Set<string> = new Set(target.map((t) => t.triple));
    const unknown: string[] = published.filter((t) => !known.has(t));

    if (unknown.length) throw new Error(`unknown: ${unknown.join(', ')}`);

    const common: string[] = [];
    const others: { name: string; text: string }[] = [];

    for (const [key, { name, is_common: isCommon }] of Object.entries(family)) {
        const triples: string[] = published.filter((triple) =>
            target.some((t) => t.triple === triple && t.family === key),
        );

        if (!triples.length) continue;

        const table: string = getSystemTable(triples, version, url);
        const text: string = `### ${name}\n\n${table}`;

        if (isCommon) common.push(text);
        else others.push({ name, text });
    }

    const parts: string[] = [
        '## Download\n',
        ...common,
        getFolded(others),
        `Checksums are in [SHA256SUMS](${url}/SHA256SUMS).\n`,
    ];

    return parts.filter(Boolean).join('\n');
}
