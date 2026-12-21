// Writes the text of the release: the changes of the version, the downloads, the missing targets.
// Usage: bun .github/release/publish/notes/notes.bun.ts <repository> <version> <publish> <gate-notes> <out>
//   <repository>  owner/name on GitHub
//   <publish>     the published triples, one per line (release-gate.bun.ts)
//   <gate-notes>  Markdown about the missing targets (release-gate.bun.ts)

import { readConfig } from '../../plan/config/read-config.ts';
import { CHANGELOG_PATH } from './changelog-path.ts';
import { getChanges } from './get-changes.ts';
import { getDownloads } from './get-downloads.ts';

/** Writes the text to the file named on the command line. */
async function main(): Promise<void> {
    const [repository, version, publish, gateNotes, out]: string[] =
        Bun.argv.slice(2);

    if (!repository || !version || !publish || !gateNotes || !out)
        throw new Error(
            'usage: notes.bun.ts <repository> <version> <publish> <gate-notes> <out>',
        );

    const published: string[] = (await Bun.file(publish).text())
        .split('\n')
        .filter(Boolean);
    const changes: string = getChanges(
        await Bun.file(CHANGELOG_PATH).text(),
        version,
    );
    const url: string = `https://github.com/${repository}/releases/download/v${version}`;

    await Bun.write(
        out,
        [
            changes && `## Changes\n\n${changes}\n\n`,
            getDownloads(await readConfig(), published, version, url),
            await Bun.file(gateNotes).text(),
        ].join(''),
    );
}

if (import.meta.main) await main();
