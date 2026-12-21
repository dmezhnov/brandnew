// node:fs: Bun has no API for symbolic links and directory listings of them.
import { stat } from 'node:fs/promises';

/** Whether the path leads to an existing file (a dangling link does not). */
export async function works(path: string): Promise<boolean> {
    return stat(path).then(
        () => true,
        () => false,
    );
}
