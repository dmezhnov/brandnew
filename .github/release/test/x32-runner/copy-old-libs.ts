import { run } from '../../../../scripts/common/run.ts';
import { output } from '../../common/output.ts';

/**
 * Copies the libraries of an old root into libx32 under dir, where the guest has its own of
 * the same names; returns their paths under dir.
 */
export async function copyOldLibs(
    root: string,
    dir: string,
): Promise<string[]> {
    const from: string = `${root}/lib/x86_64-linux-gnux32`;
    // Links too: only they have the names that programs ask for.
    const names: string[] = [
        ...new Bun.Glob('*.so.*').scanSync({ cwd: from, onlyFiles: false }),
    ].sort();

    if (!names.includes('libc.so.6'))
        throw new Error(`${from} has no libc.so.6`);

    await run(Bun.$`mkdir ${dir}/libx32`, 'mkdir libx32');
    await output([
        'cp',
        '-L',
        ...names.map((name) => `${from}/${name}`),
        `${dir}/libx32`,
    ]);
    return names.map((name) => `libx32/${name}`);
}
