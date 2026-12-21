import { getSha256 } from '../../publish/assets/get-sha256.ts';

/**
 * Prints the SHA-256 of the programs and throws unless those of the release archive in the
 * directory released are the ones in tested, which the tests on the newest version ran.
 */
export async function checkSamePrograms(
    tested: string,
    released: string,
    names: string[],
): Promise<void> {
    for (const name of names) {
        const [before, now]: [string, string] = [
            await getSha256(`${tested}/${name}`),
            await getSha256(`${released}/${name}`),
        ];

        console.log(`${now}  ${name}`);

        if (now !== before)
            throw new Error(
                `${name} of the archive is not the tested one, whose SHA-256 is ${before}`,
            );
    }
}
