import { getFindings } from './function-docs/get-findings.ts';

/** Prints the doc comments missing in the Rust files named on the command line. */
async function main(): Promise<void> {
    for (const path of Bun.argv.slice(2))
        for (const f of getFindings(path, await Bun.file(path).text()))
            console.log(
                `${path}:${f.line}:1: [error] ${f.message} (function-docs)`,
            );
}

if (import.meta.main) await main();
