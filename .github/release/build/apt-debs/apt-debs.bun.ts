// Installs Ubuntu packages in steps, so that CI can cache their files
// (.github/actions/apt-install).
// Usage: PACKAGES="<names>" bun .github/release/build/apt-debs/apt-debs.bun.ts <plan | download <dir> | install <dir>>
//   plan      updates the package lists and names the cache of the files apt wants:
//             writes key=<key> to GITHUB_OUTPUT (prints it without one); empty = nothing to download
//   download  fetches those files into <dir>
//   install   installs from <dir>, without the network
// Needs apt-get and timeout; sudo when not root.

import { download } from './download.ts';
import { getPackageNames } from './get-package-names.ts';
import { install } from './install.ts';
import { plan } from './plan.ts';

/** Runs the step named on the command line: plan, download or install. */
async function main(): Promise<void> {
    const [cmd, dir]: string[] = Bun.argv.slice(2);
    const names: string[] = getPackageNames(Bun.env.PACKAGES ?? '');

    if (cmd === 'plan') await plan(names);
    else if (cmd === 'download' && dir) await download(dir, names);
    else if (cmd === 'install' && dir) await install(dir, names);
    else
        throw new Error(
            'usage: apt-debs.bun.ts <plan | download <dir> | install <dir>>',
        );
}

if (import.meta.main) await main();
