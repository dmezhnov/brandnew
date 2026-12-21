/**
 * Accepts that the image could not be downloaded when `out` already has its libraries, taken
 * from the same image by an earlier run; otherwise the failure stays an error.
 */
export async function keepRestored(error: unknown, out: string): Promise<void> {
    if (!(await Bun.file(`${out}/root.tgz`).exists())) throw error;
    console.error(String(error));
    console.log(
        '::warning::the OS image could not be downloaded; its libraries come from the cache of an earlier run',
    );
}
