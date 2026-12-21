import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { fetchRoot } from './chroot/fetch-root.ts';
import { getAnyvmArgs } from './get-anyvm-args.ts';
import { getChrootScript } from './chroot/get-chroot-script.ts';
import { getFailure } from '../common/get-failure.ts';
import { getGuestScript } from '../common/get-guest-script.ts';
import { getTestExecutables } from '../common/get-test-executables.ts';
import { getArtifactLine } from './testing/get-artifact-line.ts';
import { netbsd } from './testing/netbsd.ts';
import { runChrootScript } from './testing/run-chroot-script.ts';
import { runAnyvm } from './run-anyvm.ts';
import { runGuest } from './testing/run-guest.ts';
import { writeRootSet } from './testing/write-root-set.ts';

test('the chroot commands follow the guest OS', () => {
    const script = getChrootScript('freebsd');

    expect(script).toContain('mount -t devfs devfs /var/tmp/brandnew-root/dev');
    expect(script).toContain('mount -t nullfs /tmp/brandnew-tests ');
    expect(() => getChrootScript('redox')).toThrow(
        'no chroot commands for redox',
    );
});

describe('tests in a VM', () => {
    test('anyvm runs again only while the guest has no image', async () => {
        for (const [image, runs, why] of [
            [3, 3, ''],
            [1, 1, ''],
            [9, 4, 'the image of the guest was not downloaded'],
        ] as const)
            await inTempDir(async (dir) => {
                const script = `echo x >> "$0/runs"; test "$(wc -l < "$0/runs")" -lt ${image} || { mkdir -p "$0/vm/os"; touch "$0/vm/os/a.qcow2"; }; echo ran; exit 1`;
                const run = runAnyvm(['sh', '-c', script, dir], `${dir}/vm`, 1);

                if (why) await expect(run).rejects.toThrow(why);
                else expect(await run).toEqual({ code: 1, out: 'ran\n' });

                const text = await Bun.file(`${dir}/runs`).text();

                expect(text).toBe('x\n'.repeat(runs));
            });
    });

    test('all test binaries pass', async () => {
        const r = await runGuest({ a: 0, b: 0 });

        expect(r.code).toBe(0);
        expect(getFailure(r.code, r.out, 2)).toBe('');
    });

    test('a failing binary fails the run and does not stop the others', async () => {
        const r = await runGuest({ a: 101, b: 0 });

        expect(r.code).not.toBe(0);
        expect(r.out).toContain('FAILED uid 65534 ./a');
        expect(getFailure(r.code, r.out, 2)).toBe(
            '2 of 4 runs of the test binaries passed',
        );
    });

    test('a failure as one user is a failure and does not stop the other', async () => {
        const r = await runGuest(
            { a: 0 },
            undefined,
            'test "$1" != 0 || exit 1; shift; exec "$@"',
        );

        expect(r.out).toContain('FAILED uid 0 ./a');
        expect(getFailure(0, r.out, 1)).toBe(
            '1 of 2 runs of the test binaries passed',
        );
    });

    test('a failure is seen even when the VM reports exit 0', async () => {
        const r = await runGuest({ a: 1 });

        expect(getFailure(0, r.out, 1)).toBe(
            '0 of 2 runs of the test binaries passed',
        );
    });

    test('the tests get the number of threads of the target', async () => {
        const one = await runGuest({ a: 0, b: 0 }, 1);

        expect(one.out.match(/^threads: .*$/gm)).toEqual([
            'threads: 1',
            'threads: 1',
            'threads: 1',
            'threads: 1',
        ]);
        expect(getGuestScript(['a'])).not.toContain('RUST_TEST_THREADS');
    });

    test('a guest that never ran the script to the end is a failure', () => {
        expect(getFailure(0, 'booted\n', 1)).toContain('did not finish');
    });

    test('a non-zero exit of the VM is a failure even when the tests passed', async () => {
        const r = await runGuest({ a: 0 });

        expect(getFailure(255, r.out, 1)).toBe('anyvm exited 255');
    });

    test("test executables come from cargo's JSON, programs are left out", () => {
        const program = getArtifactLine(false, '/t/new');
        const lines = [program, getArtifactLine(true, '/t/cli-1'), 'note', ''];

        expect(getTestExecutables(lines.join('\n'))).toEqual(['/t/cli-1']);
        expect(() => getTestExecutables(program)).toThrow('no test');
    });

    test('anyvm gets the OS, release and architecture of the target', () => {
        const args = getAnyvmArgs(netbsd, '/s', '/d');

        expect(args.slice(0, 6)).toEqual([
            '--os',
            'netbsd',
            '--release',
            '11.1',
            '--arch',
            'sparc64',
        ]);
        expect(args).toContain('/s:/tmp/brandnew-tests');
        expect(args).not.toContain('--cpu-type');
        expect(args).not.toContain('--cpu');
        expect(args[args.indexOf('--vnc') + 1]).toBe('off');
        expect(args.at(-1)).toBe('sh /tmp/brandnew-tests/run.sh');

        const cpu = 'cortex-a72';

        expect(
            getAnyvmArgs({ ...netbsd, cpu }, '/s', '/d').slice(6, 8),
        ).toEqual(['--cpu-type', cpu]);
        expect(
            getAnyvmArgs({ ...netbsd, cpus: 1 }, '/s', '/d').slice(6, 8),
        ).toEqual(['--cpu', '1']);
    });

    test('a target with a root runs its tests in a chroot', () => {
        const root = { url: 'https://x/base.tgz', sha512: '0' };

        expect(getAnyvmArgs({ ...netbsd, root }, '/s', '/d').at(-1)).toBe(
            'sh /tmp/brandnew-tests/chroot.sh',
        );
    });

    test('the chroot script unpacks the set, then runs the tests inside', async () => {
        await inTempDir(async (dir) => {
            await writeRootSet(dir);

            const r = await runChrootScript(dir);

            expect(r.err).toBe('');
            expect(r.code).toBe(0);

            const has = (f: string) => Bun.file(`${dir}/root/${f}`).exists();

            expect(await has('usr/libexec/ld.elf_so')).toBe(true);
            expect(await has('usr/bin/cc')).toBe(false);
            expect(r.commands).toEqual([
                `mount -t null /dev ${dir}/root/dev`,
                `mount -t null ${dir}/tests ${dir}/root${dir}/tests`,
                `chroot ${dir}/root /bin/sh ${dir}/tests/run.sh`,
            ]);
        });
    });

    test('a downloaded root must match its hash', async () => {
        const server = Bun.serve({ port: 0, fetch: () => new Response('set') });
        const url = server.url.href;
        const sha512 = new Bun.CryptoHasher('sha512')
            .update('set')
            .digest('hex');

        await inTempDir(async (dir) => {
            const out = `${dir}/root.tgz`;

            await expect(fetchRoot({ url, sha512: '00' }, out)).rejects.toThrow(
                'sha512',
            );
            expect(await Bun.file(out).exists()).toBe(false);
            await fetchRoot({ url, sha512 }, out);
            expect(await Bun.file(out).text()).toBe('set');
        }).finally(() => server.stop(true));
    });
});
