import { getSha256 } from './get-sha256.ts';

/** Writes SHA256SUMS of the files in dir, in the format of `sha256sum -c`. */
export async function writeSums(files: string[], dir: string): Promise<void> {
    let sums: string = '';

    for (const f of files) sums += `${await getSha256(`${dir}/${f}`)}  ${f}\n`;
    await Bun.write(`${dir}/SHA256SUMS`, sums);
}
