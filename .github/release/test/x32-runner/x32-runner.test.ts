import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { appendedInitrd } from './appended-initrd.ts';
import { copyOldLibs } from './copy-old-libs.ts';
import { FILES } from './files.ts';
import { getArgsFile } from './get-args-file.ts';
import { getImageDir } from './get-image-dir.ts';
import { getQemuCommand } from './get-qemu-command.ts';
import { getStatus } from './get-status.ts';
import { listInitrd } from './testing/list-initrd.ts';
import { writeInitrdFiles } from './testing/write-initrd-files.ts';

describe('x32 runner', () => {
    test("reads the guest's exit status, rejects garbage and an empty file", () => {
        expect(getStatus('0\r\n')).toBe(0);
        expect(getStatus('101\n')).toBe(101);

        for (const bad of ['', '256', 'panic'])
            expect(() => getStatus(bad)).toThrow('valid exit status');
    });

    test("ends every argument with NUL, as the guest's xargs -0 reads them", () => {
        expect(getArgsFile(['--exact', 'a b'])).toBe('--exact\0a b\0');
        expect(getArgsFile([])).toBe('');
    });

    test("takes qemu, kernel and initramfs from the action's runner directory", () => {
        expect(getImageDir(['/t/qemu-system-x32.Ab/qemu-system-x32'])).toBe(
            '/t/qemu-system-x32.Ab',
        );
        expect(() => getImageDir(['qemu-x86_64'])).toThrow('qemu-system-x32');
        expect(() => getImageDir([])).toThrow('qemu-system-x32');

        const cmd: string[] = getQemuCommand('/i', '/w/initrd.gz', '/w/status');

        expect(cmd.slice(0, 3)).toEqual([
            'timeout',
            '6m',
            '/i/qemu/bin/qemu-system-x86_64',
        ]);
        expect(cmd).toContain('file:/w/status');
        expect(cmd).toContain('/i/linux');
        expect(cmd[cmd.indexOf('-append') + 1]).toContain('syscall.x32=y');
    });

    // The archive really holds the test binary and both commands, executable.
    test('the appended initramfs holds run_as as test, args, the test binary, new and brandnew', async () => {
        await inTempDir(async (dir) => {
            await writeInitrdFiles(dir);

            const rows: string[] = await listInitrd(
                await appendedInitrd(dir),
                dir,
            );

            expect(rows.map((r) => r.split(/\s+/).pop())).toEqual(FILES);

            for (const r of rows.filter((r) => !r.endsWith(' args')))
                expect(r.startsWith('-rwxr-xr-x')).toBe(true);

            expect(rows.every((r) => r.includes(' root '))).toBe(true);
        });
    });

    // The guest looks for its libraries in /libx32, by the names the programs ask for.
    test('the old libraries lie in libx32 of the initramfs as files, not links', async () => {
        await inTempDir(async (dir) => {
            const from: string = `${dir}/root/lib/x86_64-linux-gnux32`;

            await expect(copyOldLibs(`${dir}/root`, dir)).rejects.toThrow();
            await Bun.write(`${from}/libc-2.27.so`, 'libc');
            await Bun.$`ln -s libc-2.27.so ${from}/libc.so.6`;
            await writeInitrdFiles(dir);

            const libs: string[] = await copyOldLibs(`${dir}/root`, dir);
            const rows: string[] = await listInitrd(
                await appendedInitrd(dir, libs),
                dir,
            );

            expect(libs).toEqual(['libx32/libc.so.6']);
            expect(rows.at(-1)).toMatch(/^-.* libx32\/libc\.so\.6$/);
        });
    });
});
