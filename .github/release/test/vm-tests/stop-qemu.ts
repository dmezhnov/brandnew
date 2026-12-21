/**
 * Stops the QEMU that anyvm leaves running, and waits until it is gone. dataDir: the guest's
 * own, named in its command. signal: TERM when the disk is started again, for KILL loses what
 * QEMU has not yet written of it.
 */
export async function stopQemu(
    dataDir: string,
    signal: 'KILL' | 'TERM' = 'KILL',
): Promise<void> {
    for (;;) {
        const r: Bun.$.ShellOutput =
            await Bun.$`pkill -${signal} -f -- ${dataDir}`.quiet().nothrow();

        // 1 = nothing was running.
        if (r.exitCode === 1) return;
        else if (r.exitCode !== 0)
            throw new Error(
                `pkill failed (exit ${r.exitCode}): ${r.stderr.toString().trim()}`,
            );
        else await Bun.sleep(100);
    }
}
