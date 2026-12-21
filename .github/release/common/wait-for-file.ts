/**
 * Waits about 10 seconds for a file under root; throws with the driver's log when it does
 * not appear.
 */
export async function waitForFile(
    root: string,
    expected: string,
    log: string,
): Promise<void> {
    for (let i: number = 0; i < 50; i++) {
        if (await Bun.file(`${root}/${expected}`).exists()) return;
        await Bun.sleep(200);
    }

    throw new Error(
        `no ${expected} in the image: ${await Bun.file(log).text()}`,
    );
}
