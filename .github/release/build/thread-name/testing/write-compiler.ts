import { writeProgram } from '../../../test/vm-tests/testing/write-program.ts';

/** Writes a compiler that puts "object" into the file after -o. */
export async function writeCompiler(path: string): Promise<void> {
    await writeProgram(
        path,
        'while [ "$1" != -o ]; do shift; done; echo object > "$2"',
    );
}
