import { copy } from './copy.ts';

/**
 * Copies new, brandnew and run_as (examples/run_as.rs) into a directory: tests/cli.rs
 * looks for the first two next to the test binary.
 */
export async function copyBinaries(from: string, to: string): Promise<void> {
    for (const file of ['new', 'brandnew', 'examples/run_as'])
        await copy(`${from}/${file}`, `${to}/${file.split('/').pop()}`);
}
