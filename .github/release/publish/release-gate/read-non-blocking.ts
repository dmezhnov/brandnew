import type { NonBlocking } from './non-blocking.ts';
import { readToml } from './read-toml.ts';

/** The targets of non-blocking.toml, whose failure does not stop a release. */
export async function readNonBlocking(): Promise<NonBlocking[]> {
    const { target } = (await readToml('non-blocking.toml')) as {
        target?: NonBlocking[];
    };

    return target ?? [];
}
