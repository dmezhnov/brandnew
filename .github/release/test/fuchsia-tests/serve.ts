import { output } from '../../common/output.ts';
import { REPOSITORY } from './repository.ts';

/** Serves the package repository in the background and registers it with the emulator. */
export async function serve(ffx: string[], repository: string): Promise<void> {
    await output([
        ...ffx,
        'repository',
        'server',
        'start',
        '--background',
        '--address',
        '[::]:0',
        '--repo-path',
        repository,
        '--repository',
        REPOSITORY,
    ]);
}
