/** The script of setup-cross-toolchain-action that this job ran. */
export async function getActionScript(): Promise<string> {
    const work: string | undefined = Bun.env.RUNNER_WORKSPACE;

    if (!work) throw new Error('RUNNER_WORKSPACE is not set');

    const cwd: string = `${work}/../_actions/taiki-e/setup-cross-toolchain-action`;
    const paths: string[] = [
        ...new Bun.Glob('*/main.sh').scanSync({ cwd, onlyFiles: true }),
    ];

    if (paths.length !== 1)
        throw new Error(`${paths.length} scripts in ${cwd}, expected one`);

    return Bun.file(`${cwd}/${paths[0]}`).text();
}
