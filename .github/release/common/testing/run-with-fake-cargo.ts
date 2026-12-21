import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';

/**
 * Runs `build` for s390x with a linker of the CI action and programs that print how they
 * were called: "<name> <arguments>|<linker>|<added variable>"; they exit with 3.
 */
export async function runWithFakeCargo(
    zig: string,
): Promise<{ out: string; code: number }> {
    const linker: string = 'CARGO_TARGET_S390X_UNKNOWN_LINUX_GNU_LINKER';
    const script: string = `import { runCargo } from '${import.meta.dir}/../run-cargo.ts'; process.exit(runCargo(['build'], { ADDED: '1' }));`;

    return await inTempDir(async (dir) => {
        for (const name of ['cargo', 'cargo-zigbuild']) {
            await Bun.write(
                `${dir}/${name}`,
                `#!/bin/sh\necho "${name} $*|$${linker}|$ADDED"\nexit 3\n`,
            );
            await Bun.$`chmod +x ${dir}/${name}`.quiet();
        }

        const r: Bun.$.ShellOutput =
            await Bun.$`${process.execPath} -e ${script}`
                .env({
                    PATH: `${dir}:${Bun.env.PATH}`,
                    BRANDNEW_ZIG_TARGET: zig,
                    [linker]: 'gcc',
                })
                .quiet()
                .nothrow();

        return { out: r.stdout.toString(), code: r.exitCode };
    });
}
