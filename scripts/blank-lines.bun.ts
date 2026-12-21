import { formatBlankLines } from './blank-lines/format-blank-lines.ts';

/** Corrects the blank lines of the Rust files named on the command line, in place. */
async function main(): Promise<void> {
    for (const path of Bun.argv.slice(2)) {
        const text: string = await Bun.file(path).text();

        try {
            const formatted: string = formatBlankLines(text);

            if (formatted !== text) await Bun.write(path, formatted);
        } catch (cause) {
            throw new Error(`cannot format ${path}`, { cause });
        }
    }
}

if (import.meta.main) await main();
