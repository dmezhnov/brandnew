/**
 * Paths of the test executables in the output of `cargo test --no-run
 * --message-format=json`.
 */
export function getTestExecutables(json: string): string[] {
    const found: string[] = [];

    for (const line of json.split('\n')) {
        if (!line.startsWith('{')) continue;

        const m = JSON.parse(line) as {
            reason: string;
            profile?: { test: boolean };
            executable?: string | null;
        };

        if (m.reason === 'compiler-artifact' && m.profile?.test && m.executable)
            found.push(m.executable);
    }

    if (!found.length) throw new Error('cargo built no test executable');
    return found;
}
