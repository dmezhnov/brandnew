import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { downgradeGuest } from './downgrade/downgrade-guest.ts';
import { getDowngradeScript } from './downgrade/get-downgrade-script.ts';
import { fetchRoot } from './chroot/fetch-root.ts';
import { getAnyvmArgs } from './get-anyvm-args.ts';
import { getChrootScript } from './chroot/get-chroot-script.ts';
import { getFailure } from '../common/get-failure.ts';
import { getWrongRelease } from './get-wrong-release.ts';
import { getKeyCommand } from './image/get-key-command.ts';
import { getUserData } from './image/get-user-data.ts';
import { tee } from '../common/tee.ts';
import { getGuestScript } from '../common/get-guest-script.ts';
import { getTestExecutables } from '../common/get-test-executables.ts';
import { getArtifactLine } from './testing/get-artifact-line.ts';
import { netbsd } from './testing/netbsd.ts';
import { runChrootScript } from './testing/run-chroot-script.ts';
import { getMmioQemu } from './mmio/get-mmio-qemu.ts';
import { stageMmioQemu } from './mmio/stage-mmio-qemu.ts';
import { getUsedPath } from './qemu/get-used-path.ts';
import { stageOwnQemu } from './qemu/stage-own-qemu.ts';
import { runAnyvm } from './run-anyvm.ts';
import { runGuest } from './testing/run-guest.ts';
import { GUEST_DIR } from '../common/guest-dir.ts';
import { runOnConsole } from './console/run-on-console.ts';
import type { Downgrade } from './downgrade/downgrade.ts';
import type { Vm } from './vm.ts';
import type { VmRoot } from './vm-root.ts';
import { writeProgram } from './testing/write-program.ts';
import { MARK } from '../common/mark.ts';
import { UNAME_MARK } from '../common/uname-mark.ts';
import { stopQemu } from './stop-qemu.ts';
import { stopGuest } from './stop-guest.ts';
import { startAgainWhenStuck } from './start-again-when-stuck.ts';
import { startGuest } from './start-guest.ts';
import type { Teed } from '../common/teed.ts';
import { writeRootSet } from './testing/write-root-set.ts';

test('the chroot commands follow the guest OS', () => {
    const script: string = getChrootScript('freebsd');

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
                const script: string = `echo x >> "$0/runs"; test "$(wc -l < "$0/runs")" -lt ${image} || { mkdir -p "$0/vm/os"; touch "$0/vm/os/a.qcow2"; }; echo ran; exit 1`;
                const run: Promise<Teed> = runAnyvm(
                    ['sh', '-c', script, dir],
                    `${dir}/vm`,
                    60_000,
                    false,
                    1,
                );

                if (why) await expect(run).rejects.toThrow(why);
                else expect(await run).toEqual({ code: 1, out: 'ran\n' });

                const text: string = await Bun.file(`${dir}/runs`).text();

                expect(text).toBe('x\n'.repeat(runs));
            });
    });

    test('a command is stopped when the mark is late, even if a child keeps the pipe', async () => {
        const started: number = Date.now();

        expect(
            await tee(['sh', '-c', 'echo early; sleep 4 & wait'], {
                mark: 'mark',
                ms: 300,
            }),
        ).toEqual({ code: 137, out: 'early\n', isStuck: true });
        expect(Date.now() - started).toBeLessThan(3000);
        expect(
            await tee(
                ['sh', '-c', 'printf ma; sleep 0.1; echo rk; sleep 2; exit 3'],
                {
                    mark: 'mark',
                    ms: 1500,
                },
            ),
        ).toEqual({ code: 3, out: 'mark\n' });
    });

    test('a guest stuck before its tests is started again once, with a new disk', async () => {
        const downgrade: Downgrade = { from: '10.0', sets: [] };
        const mark: string = `echo "${UNAME_MARK} x"`;
        const hang: string = 'sleep 4 & wait';

        for (const { vm, bodies, runs, code } of [
            // Stuck, then the tests pass.
            { vm: netbsd, bodies: [hang, mark], runs: 2, code: 0 },
            { vm: netbsd, bodies: [hang, hang], runs: 2, code: null },
            // On a console the tests never begin, then they pass and anyvm does not learn of it.
            {
                vm: { ...netbsd, console: '/dev/console' },
                bodies: [
                    `echo boot > "$log"; ${hang}`,
                    `${mark} > "$log"; echo "${MARK} 2" >> "$log"; ${hang}`,
                ],
                runs: 2,
                code: 0,
            },
            // Its tests take longer than the limit and fail.
            {
                vm: netbsd,
                bodies: [`${mark}; sleep 2; exit 1`],
                runs: 1,
                code: 1,
            },
            {
                vm: { ...netbsd, downgrade },
                bodies: [hang, mark, mark],
                runs: 3,
                code: 0,
            },
        ])
            await inTempDir(async (dir) => {
                const cases: string = bodies
                    .map((body, i) => `${i + 1}) ${body} ;;`)
                    .join('\n');

                await writeProgram(
                    `${dir}/anyvm`,
                    `echo x >> ${dir}/runs
n=$(($(wc -l < ${dir}/runs)))
ls ${dir}/vm >> ${dir}/disks 2> /dev/null
mkdir -p ${dir}/vm
touch ${dir}/vm/$n.qcow2
log=${dir}/vm/a.serial.log
case $n in
${cases}
esac`,
                );

                const run: Promise<Teed> = startAgainWhenStuck(() =>
                    startGuest(vm, dir, dir, false, 1500, `${dir}/anyvm`),
                );

                if (code === null)
                    await expect(run).rejects.toThrow(
                        'the guest did not begin its tests in time, twice',
                    );
                else {
                    const result: Teed = await run;

                    expect(result.code).toBe(code);
                    expect(result.isStuck).toBeUndefined();
                }

                expect(await Bun.file(`${dir}/runs`).text()).toBe(
                    'x\n'.repeat(runs),
                );
                // Only the disk that the downgrade made is started again.
                expect(await Bun.file(`${dir}/disks`).text()).toBe(
                    'downgrade' in vm ? '2.qcow2\n' : '',
                );
            });
    }, 20_000);

    test('tests on a console are followed to their end', async () => {
        const begin: string = `mkdir -p "$0"; echo "${UNAME_MARK} x" > "$0/a.serial.log"; exec >> "$0/a.serial.log"`;

        for (const [body, code, out] of [
            // Longer than the limit, which is for their beginning only.
            [
                `${begin}; sleep 1.5; echo "${MARK} 14"; sleep 9`,
                0,
                `${MARK} 14\n`,
            ],
            // The number comes late: the line is not taken before its end.
            [
                `${begin}; printf "${MARK} 1"; sleep 1; echo 4; sleep 9`,
                0,
                `${MARK} 14\n`,
            ],
            // anyvm ends in the middle of the tests, with and without an error.
            [`${begin}; echo "== uid 0"`, 1, '== uid 0\n'],
            [`${begin}; echo "== uid 0"; exit 3`, 3, '== uid 0\n'],
        ] as const)
            await inTempDir(async (dir) => {
                const started: number = Date.now();

                expect(
                    await runOnConsole(
                        ['sh', '-c', body, `${dir}/vm`],
                        `${dir}/vm`,
                        1000,
                    ),
                ).toEqual({ code, out: `${UNAME_MARK} x\n${out}` });
                // anyvm is stopped, not waited for.
                expect(Date.now() - started).toBeLessThan(5000);
            });
    }, 20_000);

    test('all output of the guest script goes to the console', async () => {
        await inTempDir(async (dir) => {
            const script: string = getGuestScript(
                ['a'],
                dir,
                undefined,
                `${dir}/console`,
            );

            await writeProgram(`${dir}/run_as`, 'echo out; echo err >&2');

            const r: Bun.$.ShellOutput = await Bun.$`sh -c ${script}`.quiet();

            expect(r.stdout.toString() + r.stderr.toString()).toBe('');

            const text: string = await Bun.file(`${dir}/console`).text();

            expect(text).toContain(UNAME_MARK);
            expect(text).toContain('out\nerr\n');
            expect(text).toContain(`${MARK} 2\n`);
        });
    });

    test('the guest is stopped and its images are deleted, another one stays', async () => {
        await inTempDir(async (dir) => {
            const [own, other]: Bun.Subprocess[] = ['own', 'other'].map(
                (name) =>
                    Bun.spawn(
                        ['sh', '-c', 'read x', `${dir}/${name}/a.qcow2`],
                        {
                            stdin: 'pipe',
                        },
                    ),
            );

            await Bun.write(`${dir}/own/a.qcow2`, 'image');
            await stopGuest(`${dir}/own`);
            await own?.exited;
            expect(own?.signalCode).toBe('SIGKILL');
            expect(await Bun.file(`${dir}/own/a.qcow2`).exists()).toBe(false);
            expect(other?.exitCode).toBeNull();
            other?.kill();
            await stopGuest(`${dir}/none`);
        });
    });

    test('a guest whose disk is started again may write it to the end', async () => {
        await inTempDir(async (dir) => {
            const guest: Bun.Subprocess<'ignore', 'pipe', 'inherit'> =
                Bun.spawn(
                    [
                        'sh',
                        '-c',
                        'trap "echo saved > $0; exit" TERM; echo up; while :; do sleep 0.05; done',
                        `${dir}/a.qcow2`,
                    ],
                    { stdout: 'pipe' },
                );

            await guest.stdout.getReader().read();
            await stopQemu(dir, 'TERM');
            expect(await Bun.file(`${dir}/a.qcow2`).text()).toBe('saved\n');
        });
    });

    test('all test binaries pass', async () => {
        const r: { code: number; out: string } = await runGuest({ a: 0, b: 0 });

        expect(r.code).toBe(0);
        expect(getFailure(r.code, r.out, 2)).toBe('');
    });

    test('a failing binary fails the run and does not stop the others', async () => {
        const r: { code: number; out: string } = await runGuest({
            a: 101,
            b: 0,
        });

        expect(r.code).not.toBe(0);
        expect(r.out).toContain('FAILED uid 65534 ./a');
        expect(getFailure(r.code, r.out, 2)).toBe(
            '2 of 4 runs of the test binaries passed',
        );
    });

    test('a failure as one user is a failure and does not stop the other', async () => {
        const r: { code: number; out: string } = await runGuest(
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
        const r: { code: number; out: string } = await runGuest({ a: 1 });

        expect(getFailure(0, r.out, 1)).toBe(
            '0 of 2 runs of the test binaries passed',
        );
    });

    test('the tests get the number of threads of the target', async () => {
        const one: { code: number; out: string } = await runGuest(
            { a: 0, b: 0 },
            1,
        );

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

    test('the guest must be of the release it is asked for', async () => {
        for (const [release, uname] of [
            ['9.0', 'NetBSD netbsd 9.0 NetBSD 9.0 (GENERIC) #0: Fri Feb 14'],
            ['6.4.0', 'DragonFly  6.4-RELEASE DragonFly v6.4.0-RELEASE #0:'],
            ['13.2', 'FreeBSD freebsd 13.2-RELEASE FreeBSD 13.2-RELEASE'],
            ['r151044', 'SunOS omnios 5.11 omnios-r151044-513bc64de92 i86pc'],
        ] as const)
            expect(getWrongRelease(`${UNAME_MARK} ${uname}\n`, release)).toBe(
                '',
            );

        for (const uname of ['NetBSD 19.0', 'NetBSD 9.04', 'NetBSD 11.1'])
            expect(getWrongRelease(`${UNAME_MARK} ${uname}`, '9.0')).toContain(
                uname,
            );

        expect(getWrongRelease('NetBSD 9.0', '9.0')).toContain('did not name');

        const r: { code: number; out: string } = await runGuest({ a: 0 });
        const own: string = (await Bun.$`uname -r`.text()).trim();

        expect(getWrongRelease(r.out, own)).toBe('');
    });

    test('a non-zero exit of the VM is a failure even when the tests passed', async () => {
        const r: { code: number; out: string } = await runGuest({ a: 0 });

        expect(getFailure(255, r.out, 1)).toBe('anyvm exited 255');
    });

    test("test executables come from cargo's JSON, programs are left out", () => {
        const program: string = getArtifactLine(false, '/t/new');
        const lines: string[] = [
            program,
            getArtifactLine(true, '/t/cli-1'),
            'note',
            '',
        ];

        expect(getTestExecutables(lines.join('\n'))).toEqual(['/t/cli-1']);
        expect(() => getTestExecutables(program)).toThrow('no test');
    });

    test('anyvm gets the OS, release and architecture of the target', () => {
        const args: string[] = getAnyvmArgs(netbsd, '/s', '/d');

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

        const cpu: string = 'cortex-a72';

        expect(
            getAnyvmArgs({ ...netbsd, cpu }, '/s', '/d').slice(6, 8),
        ).toEqual(['--cpu-type', cpu]);
        expect(
            getAnyvmArgs({ ...netbsd, cpus: 1 }, '/s', '/d').slice(6, 8),
        ).toEqual(['--cpu', '1']);
    });

    test('a guest of a cloud image gets its disk and its settings', () => {
        const args: string[] = getAnyvmArgs(netbsd, '/s', '/d', false, {
            disk: '/d/a.qcow2',
            seed: '/d/seed.iso',
            key: '/d/key',
        });

        expect(args[args.indexOf('--qcow2') + 1]).toBe('/d/a.qcow2');
        expect(args[args.indexOf('--seed') + 1]).toBe('/d/seed.iso');
        expect(getAnyvmArgs(netbsd, '/s', '/d')).not.toContain('--qcow2');
    });

    test('a guest to downgrade starts as the newer release, and its disk stays', async () => {
        const server: Bun.Server<undefined> = Bun.serve({
            port: 0,
            fetch: (r) => new Response(new URL(r.url).pathname),
        });
        const sets: VmRoot[] = ['kern', 'base'].map((name) => ({
            url: `${server.url.href}${name}`,
            sha512: new Bun.CryptoHasher('sha512')
                .update(`/${name}`)
                .digest('hex'),
        }));
        const downgrade: Downgrade = { from: '10.0', sets };
        const vm: Vm = { ...netbsd, release: '9.0', downgrade };

        for (const status of [0, 1])
            await inTempDir(async (dir) => {
                await writeProgram(
                    `${dir}/anyvm`,
                    `echo "$*" > ${dir}/args; mkdir -p ${dir}/vm; touch ${dir}/vm/a.qcow2; exit ${status}`,
                );

                const run: Promise<Teed> = downgradeGuest(
                    vm,
                    downgrade,
                    `${dir}/sets`,
                    `${dir}/vm`,
                    60_000,
                    `${dir}/anyvm`,
                );

                if (status)
                    await expect(run).rejects.toThrow(
                        'netbsd 10.0 was not made 9.0 (anyvm exit 1)',
                    );
                else await run;

                const args: string = await Bun.file(`${dir}/args`).text();

                expect(args).toContain('--release 10.0 ');
                expect(await Bun.file(`${dir}/vm/a.qcow2`).exists()).toBe(true);
                expect(await Bun.file(`${dir}/sets/set1.tar.xz`).text()).toBe(
                    '/base',
                );
                expect(await Bun.file(`${dir}/sets/run.sh`).text()).toBe(
                    getDowngradeScript('netbsd', 2),
                );
            });

        await server.stop(true);
    });

    test('the downgrade script unpacks every set in order, or fails', async () => {
        await inTempDir(async (dir) => {
            for (const [i, text] of ['kern', 'base'].entries()) {
                await Bun.write(`${dir}/in/lib`, text);
                await Bun.$`tar -cJf ${dir}/set${i}.tar.xz -C ${dir}/in lib`;
            }

            await Bun.$`mkdir ${dir}/root ${dir}/etc`;

            const script: string = getDowngradeScript('netbsd', 2)
                .replaceAll(GUEST_DIR, dir)
                .replaceAll('/etc/', `${dir}/etc/`)
                .replaceAll('/rescue/', '')
                .replaceAll('-C /\n', `-C ${dir}/root\n`);
            const run: () => Promise<Bun.$.ShellOutput> = async () =>
                await Bun.$`sh -c ${script}`.quiet().nothrow();
            const first: Bun.$.ShellOutput = await run();

            expect(first.exitCode).toBe(0);
            // Without it a guest is taken for a stuck one.
            expect(first.stdout.toString()).toStartWith(UNAME_MARK);
            expect(await Bun.file(`${dir}/root/lib`).text()).toBe('base');
            expect(await Bun.file(`${dir}/etc/rc.conf`).text()).toBe(
                'entropy=""\n',
            );
            await Bun.write(`${dir}/set0.tar.xz`, 'broken');
            expect((await run()).exitCode).not.toBe(0);
        });
    });

    test('a FreeBSD guest to downgrade keeps its settings, its loader and its headers', async () => {
        await inTempDir(async (dir) => {
            const files: string[] = [
                'etc/rc.conf',
                'boot/loader.efi',
                'boot/lua/core.lua',
                'boot/kernel/kernel',
                'usr/share/etc/x',
                'lib/libc.so.7',
            ];

            for (const file of files) {
                await Bun.write(`${dir}/old/${file}`, 'old');
                await Bun.write(`${dir}/root/${file}`, 'new');
            }

            await Bun.write(`${dir}/old/usr/include/c++/v1/__string`, 'old');
            await Bun.write(`${dir}/root/usr/include/c++/v1/__string/x`, 'new');
            await Bun.$`tar -cJf ${dir}/set0.tar.xz -C ${dir}/old .`;

            // GNU tar has no --no-fflags, and options of its own for ^ and the wildcards.
            const script: string = getDowngradeScript('freebsd', 1)
                .replaceAll(GUEST_DIR, dir)
                .replace(/^(\/rescue\/chflags|for) .*$/gm, '')
                .replace('--no-fflags', '--wildcards --anchored')
                .replaceAll("'^", "'")
                .replaceAll('/rescue/', '')
                .replaceAll('-C /\n', `-C ${dir}/root\n`);

            await Bun.$`sh -c ${script}`.quiet();

            const texts: string[] = await Promise.all(
                files.map((file) => Bun.file(`${dir}/root/${file}`).text()),
            );

            expect(texts).toEqual(['new', 'new', 'new', 'old', 'old', 'old']);
        });
    });

    test('QEMU gets a disk and a network card outside the PCI bus', async () => {
        await inTempDir(async (dir) => {
            await writeProgram(`${dir}/qemu`, 'printf "%s\\n" "$@"; exit 7');
            await writeProgram(`${dir}/mmio`, getMmioQemu(`${dir}/qemu`));

            const r: Bun.$.ShellOutput =
                await Bun.$`${dir}/mmio -name ${'a b'} -machine virt,accel=tcg -device virtio-blk-pci,drive=d -device virtio-net-pci,netdev=n -device virtio-rng-pci`
                    .quiet()
                    .nothrow();

            expect(r.exitCode).toBe(7);
            expect(r.stdout.toString().trim().split('\n')).toEqual([
                '-name',
                'a b',
                '-machine',
                'virt,accel=tcg,acpi=off',
                '-device',
                'virtio-blk-device,drive=d',
                '-device',
                'virtio-net-device,netdev=n',
                '-device',
                'virtio-rng-pci',
            ]);
        });
        await inTempDir(async (dir) => {
            const path: string | undefined = Bun.env.PATH;

            await writeProgram(`${dir}/real/qemu-system-x`, 'echo "real $*"');

            try {
                Bun.env.PATH = `${dir}/real:${path}`;
                await stageMmioQemu('x', `${dir}/own`);
                Bun.env.PATH = `${dir}/own:${Bun.env.PATH}`;
                expect(await tee(['sh', '-c', 'qemu-system-x virt,a'])).toEqual(
                    { code: 0, out: 'real virt,a,acpi=off\n' },
                );
            } finally {
                Bun.env.PATH = path;
            }
        });
        await expect(stageMmioQemu('none', '/nowhere')).rejects.toThrow(
            'qemu-system-none is not installed',
        );
    });

    test('AnyVM unpacks our QEMU in place of its own, and other archives as they are', async () => {
        await inTempDir(async (dir) => {
            const path: string | undefined = Bun.env.PATH;
            const pack: (name: string) => Promise<string> = async (name) => {
                const archive: string = `${dir}/${name}`;

                await Bun.write(`${dir}/files/name`, name);
                await Bun.$`tar --zstd -cf ${archive} -C ${dir}/files name`;
                return archive;
            };
            const ours: ArrayBuffer = await Bun.file(
                await pack('ours.tar.zst'),
            ).arrayBuffer();
            const theirs: string = await pack(
                'qemu-10.2.3-sparc64-noble.tar.zst',
            );
            const other: string = await pack('other.tar.zst');
            const server: Bun.Server<undefined> = Bun.serve({
                port: 0,
                fetch: () => new Response(ours),
            });
            const own: string = `${dir}/own`;
            const unpack: (archive: string) => Promise<string> = async (
                archive,
            ) => {
                await Bun.$`mkdir -p ${dir}/to`;
                expect(
                    await tee([
                        'sh',
                        '-c',
                        `tar --zstd -xf ${archive} -C ${dir}/to`,
                    ]),
                ).toEqual({ code: 0, out: '' });
                return await Bun.file(`${dir}/to/name`).text();
            };

            try {
                await stageOwnQemu(
                    {
                        url: server.url.href,
                        sha512: new Bun.CryptoHasher('sha512')
                            .update(ours)
                            .digest('hex'),
                    },
                    'sparc64',
                    own,
                );
                Bun.env.PATH = `${own}:${path}`;
                expect(await unpack(other)).toBe('other.tar.zst');
                expect(await Bun.file(getUsedPath(own)).exists()).toBe(false);
                expect(await unpack(theirs)).toBe('ours.tar.zst');
                expect(await Bun.file(getUsedPath(own)).exists()).toBe(true);
            } finally {
                Bun.env.PATH = path;
                await server.stop(true);
            }
        });
    });

    test('an OS without downgrade commands is refused', () => {
        expect(() => getDowngradeScript('openbsd', 1)).toThrow(
            'no downgrade commands for openbsd',
        );
    });

    test('ssh finds the key of a cloud image, and the exit code of anyvm stays', async () => {
        await inTempDir(async (dir) => {
            const key: string = `${dir}/key`;

            await Bun.$`ssh-keygen -q -t ed25519 -N ${''} -f ${key}`;

            const publicKey: string = (
                await Bun.file(`${key}.pub`).text()
            ).trim();
            const r: Bun.$.ShellOutput = await Bun.$`${getKeyCommand(key, [
                'sh',
                '-c',
                'ssh-add -L; exit "$0"',
                '3',
            ])}`
                .quiet()
                .nothrow();

            expect(r.exitCode).toBe(3);
            expect(r.stdout.toString().trim()).toBe(publicKey);
            expect(Bun.YAML.parse(getUserData(publicKey))).toEqual({
                disable_root: false,
                ssh_authorized_keys: [publicKey],
            });
        });
    });

    test('a target with a root runs its tests in a chroot', () => {
        const root: { url: string; sha512: string } = {
            url: 'https://x/base.tgz',
            sha512: '0',
        };

        expect(getAnyvmArgs({ ...netbsd, root }, '/s', '/d').at(-1)).toBe(
            'sh /tmp/brandnew-tests/chroot.sh',
        );
    });

    test('the chroot script unpacks the set, then runs the tests inside', async () => {
        await inTempDir(async (dir) => {
            await writeRootSet(dir);

            const r: { code: number; err: string; commands: string[] } =
                await runChrootScript(dir);

            expect(r.err).toBe('');
            expect(r.code).toBe(0);

            const has: (f: string) => Promise<boolean> = (f: string) =>
                Bun.file(`${dir}/root/${f}`).exists();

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
        const server: Bun.Server<undefined> = Bun.serve({
            port: 0,
            fetch: () => new Response('set'),
        });
        const url: string = server.url.href;
        const sha512: string = new Bun.CryptoHasher('sha512')
            .update('set')
            .digest('hex');

        await inTempDir(async (dir) => {
            const out: string = `${dir}/root.tgz`;

            await expect(fetchRoot({ url, sha512: '00' }, out)).rejects.toThrow(
                'sha512',
            );
            expect(await Bun.file(out).exists()).toBe(false);
            await fetchRoot({ url, sha512 }, out);
            expect(await Bun.file(out).text()).toBe('set');
        }).finally(() => server.stop(true));
    });
});
