import { run } from '../../../../scripts/common/run.ts';
import { writeOutputs } from '../../common/write-outputs.ts';
import { getCacheKey } from './get-cache-key.ts';
import { persist } from './persist.ts';
import { UPDATE_SECONDS } from './update-seconds.ts';

/**
 * Updates the package lists and writes the cache key of the files apt wants for the
 * packages.
 */
export async function plan(names: string[]): Promise<void> {
    await persist(UPDATE_SECONDS, [
        'apt-get',
        'update',
        '-q',
        '-o',
        'Acquire::http::Timeout=20',
        // Otherwise a list it could not fetch is only a warning.
        '-o',
        'APT::Update::Error-Mode=any',
    ]);

    const uris: string = await run(
        Bun.$`apt-get install -qq --no-install-recommends --print-uris ${names}`,
        'apt-get --print-uris',
    );

    await writeOutputs([`key=${getCacheKey(uris)}`]);
}
