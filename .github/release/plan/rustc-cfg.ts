import { run } from '../../../scripts/common/run.ts';

/** target_os / target_arch of a triple, from the pinned rustc. */
export async function rustcCfg(
    triple: string,
): Promise<{ os: string; arch: string }> {
    const text: string = await run(
        Bun.$`rustc --print cfg --target ${triple}`,
        `rustc --print cfg --target ${triple}`,
    );
    const os: string | undefined = text.match(/^target_os="([^"]*)"$/m)?.[1];
    const arch: string | undefined = text.match(
        /^target_arch="([^"]*)"$/m,
    )?.[1];

    if (!os || !arch)
        throw new Error(
            `${triple}: no target_os/target_arch in rustc --print cfg`,
        );

    return { os, arch };
}
