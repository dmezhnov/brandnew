// node:fs: Bun has no API to set file permissions, and a chmod command is absent on Windows runners.
import { chmod } from 'node:fs/promises';
import { BINARIES } from './binaries.ts';
import { builtBinary } from './built-binary.ts';
import { DOCS } from './docs.ts';

/**
 * Lays out the contents of the archive in the directory to: the binaries, made executable,
 * and the docs.
 */
export async function stageFiles(
    to: string,
    binDir: string,
    docsDir: string,
): Promise<void> {
    for (const b of BINARIES) {
        const f: string = await builtBinary(binDir, b);

        await Bun.write(`${to}/${f}`, Bun.file(`${binDir}/${f}`));
        await chmod(`${to}/${f}`, 0o755);
    }

    for (const d of DOCS)
        await Bun.write(`${to}/${d}`, Bun.file(`${docsDir}/${d}`));
}
