import { getInstallArgs } from './get-install-args.ts';
import { must } from './must.ts';
import { sudo } from './sudo.ts';

/** Installs the packages from the files in dir, without the network. */
export async function install(dir: string, names: string[]): Promise<void> {
    await must(['mkdir', '-p', `${dir}/partial`]);
    await must([...sudo, ...getInstallArgs(dir, names, '--no-download')]);
}
