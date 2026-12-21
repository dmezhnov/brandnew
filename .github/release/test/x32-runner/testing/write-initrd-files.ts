import { FILES } from '../files.ts';

/** Writes the files of the initramfs as they lie before it is packed. */
export async function writeInitrdFiles(dir: string): Promise<void> {
    for (const f of FILES) await Bun.write(`${dir}/${f}`, `content of ${f}`);
    await Bun.$`chmod 755 ${dir}/test ${dir}/exe ${dir}/new ${dir}/brandnew`;
}
