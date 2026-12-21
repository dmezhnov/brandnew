import { getGlibcs } from './get-glibcs.ts';

/** Fails unless root holds exactly one glibc, that of min ("glibc <version>"). */
export async function checkGlibc(root: string, min: string): Promise<void> {
    const found: string[] = await getGlibcs(root);

    if (found.length !== 1 || found[0] !== min)
        throw new Error(
            `${root} holds ${found.join(', ') || 'no glibc'}, expected ${min}`,
        );
}
