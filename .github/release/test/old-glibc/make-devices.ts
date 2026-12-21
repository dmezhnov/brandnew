import { run } from '../../../../scripts/common/run.ts';
import { DEVICES } from './devices.ts';

/** Makes the devices that Rust and the tests open. */
export async function makeDevices(dir: string): Promise<void> {
    for (const [name, minor] of Object.entries(DEVICES))
        await run(
            Bun.$`sudo -n mknod -m 666 ${dir}/${name} c 1 ${minor}`,
            `mknod ${name}`,
        );
}
