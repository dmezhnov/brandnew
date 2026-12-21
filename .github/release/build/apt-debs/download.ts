import { DOWNLOAD_SECONDS } from './download-seconds.ts';
import { getInstallArgs } from './get-install-args.ts';
import { must } from './must.ts';
import { persist } from './persist.ts';
import { sudo } from './sudo.ts';

/** Fetches the package files that apt still needs into dir, without installing them. */
export async function download(dir: string, names: string[]): Promise<void> {
    await must(['mkdir', '-p', `${dir}/partial`]);
    await persist(
        DOWNLOAD_SECONDS,
        getInstallArgs(dir, names, '--download-only'),
    );
    // apt's own root-only files; the cache action reads the directory as the user.
    await must([...sudo, 'rm', '-rf', `${dir}/partial`, `${dir}/lock`]);
}
