import { expect } from 'bun:test';
import { inTempDir } from '../../common/in-temp-dir.ts';
import type { Formatter } from './formatter.ts';
import { runFormatter } from './run-formatter.ts';

/**
 * Runs a formatter on a file that starts with a reference to another one; both hold the
 * text. Expects a change in the first file only.
 */
export async function expectOneChange(
    formatter: Formatter,
    extension: string,
    reference: string,
    text: string,
): Promise<void> {
    await inTempDir(async (dir) => {
        const before: string = `${reference}\n\n${text}`;
        const file: string = `${dir}/file.${extension}`;
        const other: string = `${dir}/other.${extension}`;

        await Bun.write(`${dir}/tsconfig.json`, '{}');
        await Bun.write(file, before);
        await Bun.write(other, text);
        await runFormatter(formatter, dir, `file.${extension}`);

        expect(await Bun.file(file).text()).not.toBe(before);
        expect(await Bun.file(other).text()).toBe(text);
    });
}
