/** Runs `mise <step>` in dir; the error of a failed step ends with the text nothing. */
export async function checkStep(
    step: string,
    dir: string,
    nothing: string,
): Promise<void> {
    console.log(`== mise ${step} (fresh checkout ${dir})`);

    const r: Bun.$.ShellOutput = await Bun.$`mise ${step}`
        .cwd(dir)
        .env({ ...Bun.env, MISE_TRUSTED_CONFIG_PATHS: dir })
        .nothrow();

    if (r.exitCode !== 0)
        throw new Error(
            `mise ${step} failed in a fresh checkout (exit ${r.exitCode}); ${nothing}`,
        );
}
