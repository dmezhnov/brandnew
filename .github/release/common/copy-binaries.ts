import { copy } from './copy.ts';

/**
 * Copies new and brandnew into a directory: tests/cli.rs looks for them next to the
 * test binary first.
 */
export async function copyBinaries(from: string, to: string): Promise<void> {
    for (const name of ['new', 'brandnew'])
        await copy(`${from}/${name}`, `${to}/${name}`);
}
