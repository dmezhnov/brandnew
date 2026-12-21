/** Runs trunk.bun.ts with trunk installed in the given directory. */
export function runTrunk(install: string, ...args: string[]) {
    const script: string = `${import.meta.dir}/../../trunk.bun.ts`;

    return Bun.spawnSync([process.execPath, script, ...args], {
        // No node (and no mise) on PATH.
        env: { PATH: `${install}/empty`, MISE_TOOL_INSTALL_PATH: install },
    });
}
