import { run } from './run.ts';

/** Calls use with a new temporary directory, removed afterwards. */
export async function inTempDir<T>(
    use: (dir: string) => Promise<T>,
): Promise<T> {
    const dir: string = await run(Bun.$`mktemp -d`, 'mktemp');

    try {
        return await use(dir);
    } finally {
        await run(Bun.$`rm -rf ${dir}`, `rm ${dir}`);
    }
}
