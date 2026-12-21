import { output } from '../../common/output.ts';

/** Creates the package repository with the built package in it. */
export async function publish(
    ffx: string[],
    built: string,
    repository: string,
): Promise<void> {
    await output([...ffx, 'repository', 'create', repository]);
    await output([
        ...ffx,
        'repository',
        'publish',
        '--package',
        `${built}/package_manifest.json`,
        repository,
    ]);
}
