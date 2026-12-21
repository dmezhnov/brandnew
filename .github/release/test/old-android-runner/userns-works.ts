/** Whether an unprivileged user and PID namespace can be made. */
export async function usernsWorks(): Promise<boolean> {
    const r: Bun.$.ShellOutput =
        await Bun.$`unshare --user --map-current-user --pid --fork true`
            .quiet()
            .nothrow();

    return r.exitCode === 0;
}
