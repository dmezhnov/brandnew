import { describe, expect, test } from 'bun:test';
import { getRunnerVar } from '../../common/get-runner-var.ts';
import { ensureUserns } from './ensure-userns.ts';
import { getCommand } from './get-command.ts';

describe('old android runner', () => {
    test("names cargo's runner variable of the triple", () => {
        expect(getRunnerVar('armv7-linux-androideabi')).toBe(
            'CARGO_TARGET_ARMV7_LINUX_ANDROIDEABI_RUNNER',
        );
    });

    test('runs in a new PID namespace through the inner runner', () => {
        expect(getCommand(['qemu-arm'], '/t/a5/x', ['--nocapture'])).toEqual([
            'unshare',
            '--user',
            '--map-current-user',
            '--pid',
            '--fork',
            '--kill-child',
            '--',
            'qemu-arm',
            '/t/a5/x',
            '--nocapture',
        ]);
    });

    test('root keeps its rights: no user namespace', () => {
        expect(getCommand(['qemu-arm'], '/t/a5/x', [], true)).toEqual([
            'unshare',
            '--pid',
            '--fork',
            '--kill-child',
            '--',
            'qemu-arm',
            '/t/a5/x',
        ]);
    });

    test('a path the Android 5 loader rejects (>= 128 bytes) fails loudly', () => {
        expect(() => getCommand([], `/${'x'.repeat(127)}`, [])).toThrow(
            '<= 127',
        );
        expect(getCommand([], `/${'x'.repeat(126)}`, [])).toContain(
            `/${'x'.repeat(126)}`,
        );
    });

    // The namespace really gives a small PID (the Android 5 mutex needs <= 65535).
    test('unshare gives the child a small PID', async () => {
        await ensureUserns();

        const r: Bun.$.ShellOutput =
            await Bun.$`${getCommand([], '/bin/sh', ['-c', 'echo $$'])}`
                .quiet()
                .nothrow();

        expect(r.exitCode).toBe(0);
        expect(Number(r.stdout.toString().trim())).toBeLessThan(10);
    });
});
