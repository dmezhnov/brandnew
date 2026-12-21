import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { getQemuArgs } from './get-qemu-args.ts';
import { runGuest } from './testing/run-guest.ts';

describe('OpenHarmony emulator', () => {
    test('the four partitions keep the order the kernel arguments name', () => {
        const args: string[] = getQemuArgs('/i');
        const drives: string[] = args.filter(
            (_, i) => args[i - 1] === '-drive',
        );

        expect(drives.map((d) => d.match(/file=\/i\/(\w+)\.img/)?.[1])).toEqual(
            ['updater', 'system', 'vendor', 'userdata'],
        );

        const append: string | undefined = args[args.indexOf('-append') + 1];

        expect(append).toContain('system=/dev/block/vdb@/usr');
        expect(append).toContain('vendor=/dev/block/vdc@/vendor');
        expect(args).toContain('-snapshot');
    });

    test("tests run in hdc's directory and keep temporary files there", async () => {
        await inTempDir(async (dir) => {
            const r: { code: number; out: string } = await runGuest(
                dir,
                'echo "tmp=$TMPDIR"',
            );

            expect(r.code).toBe(0);
            expect(r.out).toContain(`tmp=${dir}/tmp`);
            expect(r.out).toContain('passed: 2');
        });
    });
});
