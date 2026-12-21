import { formatBlankLines } from './blank-lines/format-blank-lines.ts';

/** Corrects the blank lines of the Rust files named on the command line, in place. */
async function main(): Promise<void> {
    for (const path of Bun.argv.slice(2)) {
        const text = await Bun.file(path).text();

        try {
            const formatted = formatBlankLines(text);

            if (formatted !== text) await Bun.write(path, formatted);
        } catch (cause) {
            throw new Error(`cannot format ${path}`, { cause });
        }
    }
}

if (import.meta.main) await main();
