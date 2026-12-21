// Lets programs with threads start on FreeBSD older than 12.2 (targets.toml thread_name).
// Usage: bun .github/release/build/thread-name/thread-name.bun.ts <linker> <sysroot>
//   <linker>  the compiler driver of the target, which also compiles C

import { addThreadName } from './add-thread-name.ts';

/** Adds the function to the sysroot named on the command line. */
async function main(): Promise<void> {
    const [linker, sysroot]: string[] = Bun.argv.slice(2);

    if (!linker || !sysroot)
        throw new Error('usage: thread-name.bun.ts <linker> <sysroot>');

    await addThreadName(linker, sysroot);
}

if (import.meta.main) await main();
