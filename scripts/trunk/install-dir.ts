import { run } from '../common/run.ts';

/**
 * The directory trunk is installed in. Inside trunk's own postinstall hook mise sets
 * MISE_TOOL_INSTALL_PATH; asking mise there could wait for the install that is running.
 */
export async function installDir(): Promise<string> {
    return (
        Bun.env.MISE_TOOL_INSTALL_PATH ||
        (await run(Bun.$`mise where trunk`, 'mise where trunk'))
    );
}
