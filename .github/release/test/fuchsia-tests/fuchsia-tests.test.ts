import { describe, expect, test } from 'bun:test';
import { getComponent } from './get-component.ts';
import { getPackageManifest } from './get-package-manifest.ts';
import { getSdkArch } from './get-sdk-arch.ts';
import { isPassed } from './is-passed.ts';
import { getSummary } from './testing/get-summary.ts';

describe('Fuchsia package', () => {
    test("the SDK's architecture names", () => {
        expect(getSdkArch('x86_64-unknown-fuchsia')).toBe('x64');
        expect(getSdkArch('aarch64-unknown-fuchsia')).toBe('arm64');
        expect(() => getSdkArch('riscv64gc-unknown-fuchsia')).toThrow(
            'riscv64gc',
        );
    });

    test('a component runs its binary with /tmp and may start processes', () => {
        const c = JSON.parse(getComponent('t1-cli')) as {
            program: { binary: string; environ: string[] };
            use: object[];
        };

        expect(c.program.binary).toBe('bin/t1-cli');
        expect(c.program.environ).toContain('TMPDIR=/tmp');
        expect(c.use).toContainEqual({ storage: 'tmp', path: '/tmp' });
        expect(c.use).toContainEqual({ protocol: 'fuchsia.process.Launcher' });
    });

    test('new and brandnew lie beside the tests, one component per test', () => {
        const names: string[] = ['t0-a', 't1-b'];
        const lines: string[] = getPackageManifest('/s', names, '/sdk/arch/x64')
            .trim()
            .split('\n');

        expect(lines.map((l) => l.split('=')[0])).toEqual([
            'meta/package',
            'meta/t0.cm',
            'meta/t1.cm',
            'bin/t0-a',
            'bin/t1-b',
            'bin/new',
            'bin/brandnew',
            'lib/ld.so.1',
            'lib/libfdio.so',
        ]);
    });
});

describe('run_summary.json', () => {
    test('passed only when the suite and all its cases passed', () => {
        expect(isPassed(getSummary('PASSED', 'PASSED'))).toBe(true);
        expect(isPassed(getSummary('PASSED', 'PASSED', 'FAILED'))).toBe(false);
        expect(isPassed(getSummary('TIMEDOUT', 'PASSED'))).toBe(false);
    });

    test('nothing run is not a pass', () => {
        expect(isPassed(getSummary('PASSED'))).toBe(false);
        expect(isPassed('{"data":{"suites":[]}}')).toBe(false);
        expect(isPassed('{}')).toBe(false);
    });
});
