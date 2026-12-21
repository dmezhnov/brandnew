/** Runs try_ until it returns 0, at most `attempts` times; returns the last exit code. */
export async function retry(
    attempts: number,
    try_: (attempt: number) => Promise<number>,
): Promise<number> {
    let code = 1;

    for (let i = 1; i <= attempts && code !== 0; i++) code = await try_(i);
    return code;
}
