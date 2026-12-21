/**
 * Does the work until it succeeds, at most `times` times; the pause in milliseconds between
 * two attempts doubles each time. The last failure is the error. Unless told otherwise it
 * outlasts a failure of the network of three and a half minutes.
 */
export async function retry<T>(
    work: () => Promise<T>,
    times = 4,
    pause = 30_000,
): Promise<T> {
    try {
        return await work();
    } catch (e) {
        if (times <= 1) throw e;
        console.error(`${String(e)}; again in ${pause} ms`);
        await Bun.sleep(pause);
        return retry(work, times - 1, pause * 2);
    }
}
