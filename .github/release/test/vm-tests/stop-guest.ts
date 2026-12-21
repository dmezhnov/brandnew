/**
 * Stops the QEMU that anyvm leaves running and deletes its images, so that the next guest
 * has the memory and the disk for itself. dataDir: the guest's own, named in its command.
 */
export async function stopGuest(dataDir: string): Promise<void> {
    const r: Bun.$.ShellOutput = await Bun.$`pkill -KILL -f -- ${dataDir}`
        .quiet()
        .nothrow();

    // 1 = nothing was running.
    if (r.exitCode > 1)
        throw new Error(
            `pkill failed (exit ${r.exitCode}): ${r.stderr.toString().trim()}`,
        );

    await Bun.$`rm -rf ${dataDir}`.quiet();
}
