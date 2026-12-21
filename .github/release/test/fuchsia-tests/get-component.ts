/**
 * The component manifest of a test binary: a writable /tmp and the right to start
 * the processes of new and brandnew. "system" lets it use that protocol.
 */
export function getComponent(name: string): string {
    return JSON.stringify({
        program: {
            runner: 'elf_test_runner',
            binary: `bin/${name}`,
            environ: ['RUST_BACKTRACE=1', 'TMPDIR=/tmp'],
        },
        capabilities: [{ protocol: 'fuchsia.test.Suite' }],
        expose: [{ protocol: 'fuchsia.test.Suite', from: 'self' }],
        use: [
            { storage: 'tmp', path: '/tmp' },
            { protocol: 'fuchsia.process.Launcher' },
        ],
        facets: { 'fuchsia.test': { type: 'system' } },
    });
}
