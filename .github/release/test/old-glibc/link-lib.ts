import { run } from '../../../../scripts/common/run.ts';

/**
 * Makes /lib a link to /usr/lib where the packages have only that one: in Debian since
 * 2024 the link, which programs find their loader by, comes from another package.
 */
export async function linkLib(root: string): Promise<void> {
    const { exitCode }: Bun.$.ShellOutput = await Bun.$`test -e ${root}/lib`
        .quiet()
        .nothrow();

    if (exitCode !== 0) await run(Bun.$`ln -s usr/lib ${root}/lib`, 'ln /lib');
}
