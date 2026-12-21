import { run } from '../../../../scripts/common/run.ts';
import { download } from '../../common/download.ts';
import { unpackDeb } from '../../common/unpack-deb.ts';
import type { VmRoot } from '../vm-tests/vm-root.ts';
import { checkGlibc } from './check-glibc.ts';
import { linkLib } from './link-lib.ts';
import { makeDevices } from './make-devices.ts';

/**
 * Makes root anew from Debian packages and checks that its glibc is min. As in a system,
 * / belongs to root and /tmp is open to all; /t is for the test programs.
 */
export async function makeRoot(
    root: string,
    min: string,
    packages: VmRoot[],
): Promise<void> {
    await run(Bun.$`sudo -n rm -rf ${root}`, `rm ${root}`);
    await run(
        Bun.$`mkdir -p ${root}/dev ${root}/proc ${root}/t ${root}/tmp`,
        `mkdir ${root}`,
    );

    for (const { url, sha512 } of packages)
        await unpackDeb(await download(url, 'sha512', sha512), root);

    await checkGlibc(root, min);
    await linkLib(root);
    await makeDevices(`${root}/dev`);
    await run(Bun.$`chmod 1777 ${root}/tmp`, 'chmod /tmp');
    await run(Bun.$`chmod 755 ${root}`, `chmod ${root}`);
    await run(Bun.$`sudo -n chown 0:0 ${root}`, `chown ${root}`);
}
