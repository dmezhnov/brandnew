// A linter run by trunk (one-item in .trunk/trunk.yaml): every Rust file holds one item
// (function, type, trait, constant, macro) named like the file, CreatedDirs in
// created_dirs.rs. Other files:
//   lib.rs, mod.rs            only declare and re-export modules
//   tests/*.rs                only tests
//   src/bin/                  the commands, not checked
// impl blocks belong to the item of their type.
// Prints "path:line:col: [severity] message (code)" and exits 0: trunk reads the lines.
// It reads the layout of rustfmt, where a top-level item starts at the first column.

import { getFindings } from './one-item/get-findings.ts';

/** Prints the findings of the files named on the command line. */
async function main(): Promise<void> {
    for (const path of Bun.argv.slice(2))
        for (const f of getFindings(path, await Bun.file(path).text()))
            console.log(`${path}:${f.line}:1: [error] ${f.message} (one-item)`);
}

if (import.meta.main) await main();
