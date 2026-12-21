// Fails when a program asks for more than the oldest OS version of its target has: a newer
// version of the OS or a library that is not a part of it. It would not start there.
// Usage: bun .github/release/build/check-min/check-min.bun.ts <entry> <dir>
//   <entry>  the entry of the target in the output of plan.bun.ts, as JSON
//   <dir>    the directory with new and brandnew

import type { Entry } from '../../plan/config/entry.ts';
import { builtBinary } from '../../publish/package/built-binary.ts';
import { checkProgram } from './check-program.ts';

/** Checks both programs of the target named on the command line. */
async function main(): Promise<void> {
    const [json, dir]: string[] = Bun.argv.slice(2);

    if (!json || !dir) throw new Error('usage: check-min.bun.ts <entry> <dir>');

    const entry = JSON.parse(json) as Entry;

    for (const name of ['new', 'brandnew']) {
        const file: string = `${dir}/${await builtBinary(dir, name)}`;
        const bytes: Uint8Array<ArrayBuffer> = await Bun.file(file).bytes();

        console.log(`${file}, for ${entry.min}: ${checkProgram(bytes, entry)}`);
    }
}

if (import.meta.main) await main();
