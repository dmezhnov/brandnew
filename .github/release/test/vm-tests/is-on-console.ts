/** Whether the text is in what a guest of dataDir wrote to its console. */
export async function isOnConsole(
    dataDir: string,
    text: string,
): Promise<boolean> {
    const r: Bun.$.ShellOutput =
        await Bun.$`grep -rqaF --include=${'*.serial.log'} -e ${text} ${dataDir}`
            .quiet()
            .nothrow();

    if (r.exitCode > 1)
        throw new Error(
            `grep failed (exit ${r.exitCode}): ${r.stderr.toString().trim()}`,
        );

    return r.exitCode === 0;
}
