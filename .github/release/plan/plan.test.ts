import { describe, expect, test } from 'bun:test';
import type { Downgrade } from '../test/vm-tests/downgrade/downgrade.ts';
import type { VmRoot } from '../test/vm-tests/vm-root.ts';
import type { Vm } from '../test/vm-tests/vm.ts';
import type { Config } from './config/config.ts';
import type { Entry } from './config/entry.ts';
import type { Family } from './config/family.ts';
import type { MinVm } from './config/min-vm.ts';
import { readConfig } from './config/read-config.ts';
import type { Target } from './config/target.ts';
import { plan } from './plan.ts';
import { rustcCfg } from './rustc-cfg.ts';
import { getRustflags } from './settings/get-rustflags.ts';
import { expectRejected } from './testing/expect-rejected.ts';
import { fakeCfg } from './testing/fake-cfg.ts';
import { families } from './testing/families.ts';
import { getBsd } from './testing/get-bsd.ts';
import { getEntries } from './testing/get-entries.ts';
import { getTarget } from './testing/get-target.ts';
import { getZig } from './testing/get-zig.ts';
import { image } from './testing/image.ts';
import { lib } from './testing/lib.ts';
import { unset } from './testing/unset.ts';

describe('release plan', () => {
    test('entries by triple, family runner by default, target runner overrides', async () => {
        const m: Record<string, Entry> = await plan(
            [
                getTarget('linux', { tier: 1 }),
                getTarget('macos', { triple: 'b', runner: 'mac-arm' }),
            ],
            families,
            fakeCfg,
        );

        expect(m).toEqual({
            a: {
                ...unset,
                triple: 'a',
                tier: 1,
                runner: 'ubuntu',
                os: 'os-of-a',
                arch: 'arch-of-a',
                max: 'glibc 2.43',
                dt_flags_1: '',
            },
            b: {
                ...unset,
                triple: 'b',
                tier: 2,
                runner: 'mac-arm',
                os: 'os-of-b',
                arch: 'arch-of-b',
                dt_flags_1: 'NOW,NODELETE',
            },
        });
    });

    test('the newest version is that of the target, else of the family; its tests know both glibcs', async () => {
        const [own, inherited, musl]: Entry[] = Object.values(
            await plan(
                [
                    {
                        ...getZig('s390x-linux-gnu', 'glibc 2.17'),
                        zig_sibling: undefined,
                        max: 'glibc 2.40',
                    },
                    {
                        ...getZig('i686-linux-gnu', 'glibc 2.17'),
                        zig_sibling: undefined,
                    },
                    {
                        ...getZig('i686-linux-musl', 'static'),
                        zig_sibling: undefined,
                    },
                ],
                families,
                fakeCfg,
            ),
        );

        expect([own?.max, own?.glibcs]).toEqual(['glibc 2.40', '2.17,2.40']);
        expect(inherited?.glibcs).toBe('2.17,2.43');
        expect([musl?.max, musl?.glibcs]).toEqual(['', '']);
    });

    test('a family without a job is rejected', async () => {
        await expect(
            plan([], { linux: { ...families.linux, job: '' } }, fakeCfg),
        ).rejects.toThrow('has no job');
    });

    test('old_image passes through where the family requires it', async () => {
        const old_image: string = 'https://x/i.zip';
        const [e]: Entry[] = await getEntries(
            getTarget('android', { old_image }),
        );

        expect(e?.old_image).toBe(old_image);
    });

    test('a target of an old_image_required family without old_image is rejected', async () => {
        await expectRejected('requires old_image', getTarget('android'));
    });

    test('old_image that is not an https URL is rejected', async () => {
        await expectRejected(
            'https URL',
            getTarget('android', { old_image: 'http://x/i.zip' }),
        );
    });

    test('old_image outside an old_image_required family is rejected', async () => {
        await expectRejected(
            'has no old_image_required',
            getTarget('linux', { old_image: 'https://x/i.zip' }),
        );
    });

    test('a glibc target runs its tests again on its min_libs, by its test_runner if it has one', async () => {
        const triple: string = 's390x-linux-gnu';
        const min: string = 'glibc 2.17';
        const min_libs: { url: string; sha512: string }[] = [lib];
        const test_runner: string = 'test/x32-runner/x32-runner.bun.ts';
        const [e]: Entry[] = await getEntries(
            getTarget('linux', { triple, min, min_libs }),
        );
        const [x32]: Entry[] = await getEntries(
            getTarget('linux', { triple, min, min_libs, test_runner }),
        );

        expect(e?.min_libs).toEqual([lib]);
        expect(e?.old_runner).toBe(
            'test/old-glibc-runner/old-glibc-runner.bun.ts',
        );
        expect(x32?.old_runner).toBe(test_runner);
    });

    test('min_libs are required of a glibc target, pinned, and rejected elsewhere', async () => {
        const triple: string = 's390x-linux-gnu';
        const min: string = 'glibc 2.17';

        await expectRejected(
            'requires min_libs',
            getTarget('linux', { triple, min }),
        );
        await expectRejected(
            'needs an https url and its sha512',
            getTarget('linux', {
                triple,
                min,
                min_libs: [{ ...lib, sha512: 'a' }],
            }),
        );
        await expectRejected(
            'min is no glibc',
            getTarget('linux', { min_libs: [lib] }),
        );
    });

    test('every old_runner of targets.toml exists, and only Android and glibc have one', async () => {
        const { target, family }: Config = await readConfig();
        const entries: Entry[] = Object.values(
            await plan(target, family, fakeCfg),
        );

        for (const e of entries) {
            expect([e.triple, e.old_runner !== '']).toEqual([
                e.triple,
                /-linux-(gnu|android)/.test(e.triple),
            ]);

            if (e.old_runner)
                expect(
                    await Bun.file(
                        `${import.meta.dir}/../${e.old_runner}`,
                    ).exists(),
                ).toBe(true);
        }
    });

    test('msys2 passes through on a Windows runner', async () => {
        const [e]: Entry[] = await getEntries(
            getTarget('windows', { msys2: 'MINGW32' }),
        );

        expect(e?.msys2).toBe('MINGW32');
    });

    test('an unknown msys2 environment is rejected', async () => {
        await expectRejected(
            'unknown msys2',
            getTarget('windows', { msys2: 'mingw32' }),
        );
    });

    test('msys2 on a non-Windows runner is rejected', async () => {
        await expectRejected(
            'Windows runner',
            getTarget('linux', { msys2: 'MINGW32' }),
        );
    });

    test('zig_sibling passes through when it names a target of the family built without zig', async () => {
        const entries: Entry[] = await getEntries(
            getTarget('linux', { zig_sibling: 'b' }),
            getTarget('linux', { triple: 'b' }),
        );

        expect(entries.map((e) => e.zig_sibling)).toEqual(['b', '']);
    });

    test('a zig_sibling that is unknown, of another family or itself built with zig is rejected', async () => {
        const a: Target = getTarget('linux', { zig_sibling: 'b' });

        for (const others of [
            [],
            [getTarget('windows', { triple: 'b' })],
            [getTarget('linux', { triple: 'b', zig_sibling: 'a' })],
        ])
            await expectRejected('zig_sibling "b"', a, ...others);
    });

    test('zig_target carries the oldest glibc of a gnu target', async () => {
        const b: Target = getTarget('linux', { triple: 'b' });

        for (const [target, expected] of [
            [
                getZig('arm-linux-gnueabihf', 'glibc 2.17'),
                'arm-linux-gnueabihf.2.17',
            ],
            [getZig('ppc-linux-musl', 'static'), 'ppc-linux-musl'],
        ] as const) {
            const entries: Entry[] = await getEntries(target, b);

            expect(entries.map((e) => e.zig_target)).toEqual([expected, '']);
        }
    });

    test('zig links a gnu target without a sibling too, but not one with a toolchain_image', async () => {
        const gnu: {
            triple: string;
            min: string;
            min_libs: { url: string; sha512: string }[];
        } = {
            triple: 's390x-linux-gnu',
            min: 'glibc 2.17',
            min_libs: [lib],
        };
        const [zig]: Entry[] = await getEntries(getTarget('linux', gnu));
        const [own]: Entry[] = await getEntries(
            getTarget('linux', { ...gnu, toolchain_image: image }),
        );

        expect([zig?.zig_target, zig?.toolchain_image]).toEqual([
            's390x-linux-gnu.2.17',
            '',
        ]);
        expect([own?.zig_target, own?.toolchain_image]).toEqual(['', image]);
        await expectRejected(
            'requires toolchain_image',
            getTarget('linux', { ...gnu, toolchain_image: 'ghcr.io/x/y:z' }),
        );
    });

    test('min comes from the target, else from its family', async () => {
        const toolchain_image: string = image;
        const entries: Entry[] = await getEntries(
            getBsd({ toolchain_image, min: undefined }),
            getBsd({ triple: 'b', toolchain_image, min: '10.2' }),
            getBsd({ triple: 'c', toolchain_image, min: 'max' }),
        );

        expect(entries.map((e) => e.min)).toEqual(['10.0', '10.2', 'max']);
    });

    test('a target without a min is rejected', async () => {
        for (const min of [undefined, ''])
            await expectRejected('has no min', getTarget('linux', { min }));
    });

    test('a min of a VM family is a release not newer than the guest', async () => {
        const toolchain_image: string = image;

        for (const min of ['11.1', '9.4', '11'])
            expect(
                await getEntries(getBsd({ toolchain_image, min })),
            ).toHaveLength(1);

        for (const min of ['11.2', '11.10', '12.0'])
            await expectRejected(
                'newer than the guest',
                getBsd({ toolchain_image, min }),
            );

        await expectRejected(
            'is not a release',
            getBsd({ toolchain_image, min: 'glibc 2.17' }),
        );
    });

    test('a family without the libraries of its system is rejected', async () => {
        const linux: Family = { ...families.linux, libs: undefined };

        await expect(
            plan([getTarget('linux')], { linux }, fakeCfg),
        ).rejects.toThrow('family "linux": has no libs');
    });

    test('built_for is a macOS up to min, for every macOS target and no other', async () => {
        const triple: string = 'x-apple-darwin';
        const [e]: Entry[] = await getEntries(
            getTarget('macos', {
                triple,
                min: '15',
                built_for: '10.12',
                min_runner: 'macos-15',
            }),
        );

        expect(e?.built_for).toBe('10.12');

        for (const t of [
            getTarget('macos', { triple }),
            getTarget('linux', { built_for: '10.0' }),
        ])
            await expectRejected('which all need it', t);

        for (const built_for of ['16', 'max'])
            await expectRejected(
                'is not a release up to min "15"',
                getTarget('macos', { triple, min: '15', built_for }),
            );
    });

    test('min_runner has the min, for every macOS target and no other', async () => {
        const macos: Partial<Target> = {
            triple: 'x-apple-darwin',
            min: '15',
            built_for: '10.12',
            runner: 'macos-26',
        };
        const [e]: Entry[] = await getEntries(
            getTarget('macos', { ...macos, min_runner: 'macos-15-intel' }),
        );

        expect(e?.min_runner).toBe('macos-15-intel');

        for (const t of [
            getTarget('macos', macos),
            getTarget('linux', { min_runner: 'macos-15' }),
        ])
            await expectRejected('min_runner is for the macOS targets', t);

        await expectRejected(
            'is not a second runner with macOS 15',
            getTarget('macos', { ...macos, min_runner: 'macos-26-intel' }),
        );
        await expectRejected(
            'is not a second runner with macOS 15',
            getTarget('macos', {
                ...macos,
                runner: 'macos-15',
                min_runner: 'macos-15',
            }),
        );
    });

    test('min_iso of the family is for the targets with its min', async () => {
        const windows: Family = {
            ...families.windows,
            min: 'Server 2016',
            min_iso: lib,
        };
        const get: (
            min?: string,
            min_iso?: VmRoot,
        ) => Promise<VmRoot | null | undefined> = async (min, min_iso = lib) =>
            (
                await plan(
                    [getTarget('windows', { min })],
                    { windows: { ...windows, min_iso } },
                    fakeCfg,
                )
            )['a']?.min_iso;

        expect(await get()).toEqual(lib);
        expect(await get('max')).toBeNull();
        await expect(get('Server 2019')).rejects.toThrow('not "Server 2019"');
        await expect(get(undefined, { ...lib, sha512: 'a' })).rejects.toThrow(
            'min_iso needs',
        );
    });

    test('the min of a Linux target is its glibc, or static with musl', async () => {
        for (const [triple, min] of [
            ['arm-linux-gnueabihf', '2.17'],
            ['arm-linux-gnueabihf', 'glibc 2'],
            ['arm-linux-gnueabihf', 'static'],
            ['ppc-linux-musl', 'glibc 2.17'],
        ] as const)
            await expectRejected(
                'needs min =',
                getTarget('linux', { triple, min }),
            );
    });

    test('musl is linked in; ARM programs for a glibc older than 2.23 bind their functions late', () => {
        const lazy: string = '-Crelro-level=partial -Clink-arg=-Wl,-z,lazy';

        for (const [triple, min, flags] of [
            ['ppc-linux-musl', 'static', '-Ctarget-feature=+crt-static'],
            ['arm-unknown-linux-gnueabi', 'glibc 2.17', lazy],
            ['thumbv7neon-unknown-linux-gnueabihf', 'glibc 2.22', lazy],
            ['armv5te-unknown-linux-gnueabi', 'glibc 2.23', ''],
            ['aarch64-unknown-linux-gnu', 'glibc 2.17', ''],
            ['armv7-linux-androideabi', '5.0', ''],
            ['x86_64-pc-windows-msvc', 'Server 2016', ''],
        ] as const)
            expect([triple, getRustflags(triple, min)]).toEqual([
                triple,
                flags,
            ]);
    });

    test('every target of targets.toml has a min', async () => {
        const { target, family }: Config = await readConfig();
        const entries: Entry[] = Object.values(
            await plan(target, family, fakeCfg),
        );

        expect(entries).not.toEqual([]);
        expect(entries.filter((e) => !e.min)).toEqual([]);
    });

    test('test_runner names a runner script of .github/release', async () => {
        const test_runner: string = 'test/x32-runner/x32-runner.bun.ts';
        const [e]: Entry[] = await getEntries(
            getTarget('linux', { test_runner }),
        );

        expect(e?.test_runner).toBe(test_runner);
    });

    test('a test_runner that is not a runner script there is rejected', async () => {
        for (const test_runner of [
            'test/nope-runner/nope-runner.bun.ts',
            'test/vm-tests/vm-tests.bun.ts',
            '../test/x32-runner/x32-runner.bun.ts',
        ])
            await expectRejected(
                'test_runner',
                getTarget('linux', { test_runner }),
            );
    });

    test('a VM family passes on the guest and the toolchain image', async () => {
        const [e]: Entry[] = await getEntries(
            getTarget('bsd', { vm_arch: 'sparc64', toolchain_image: image }),
        );

        expect(e?.vm).toEqual({
            os: 'netbsd',
            release: '11.1',
            arch: 'sparc64',
            cpu: '',
            libs: [],
            root: null,
        });
        expect(e?.toolchain_image).toBe(image);
    });

    test('a VM family requires vm_arch and an image pinned by digest', async () => {
        await expectRejected(
            'requires vm_arch',
            getTarget('bsd', { toolchain_image: image }),
        );

        for (const toolchain_image of [undefined, 'ghcr.io/x/y:z'])
            await expectRejected(
                'requires toolchain_image',
                getTarget('bsd', { vm_arch: 'x86_64', toolchain_image }),
            );
    });

    test('vm_arch and toolchain_image outside a VM family are rejected', async () => {
        for (const fields of [
            { vm_arch: 'x86_64' },
            { vm_cpu: 'cortex-a72' },
            { test_threads: 1 },
            { vm_libs: ['lib/libc.so.7'] },
            { vm_root: { url: 'https://x', sha512: '0'.repeat(128) } },
            { min_vm: {} },
            { static_link: true },
            { sysroot_image: { url: 'https://x', sha512: '0'.repeat(128) } },
            { libc_image: { url: 'https://x', sha256: '0'.repeat(64) } },
            { toolchain_image: image },
        ])
            await expectRejected('has no vm', getTarget('linux', fields));
    });

    test('test_threads reaches the guest, a positive whole number', async () => {
        const fields: { vm_arch: string; toolchain_image: string } = {
            vm_arch: 'x86_64',
            toolchain_image: image,
        };
        const [e]: Entry[] = await getEntries(
            getTarget('bsd', { ...fields, test_threads: 1 }),
        );

        expect(e?.vm?.threads).toBe(1);

        for (const test_threads of [0, -1, 1.5])
            await expectRejected(
                'test_threads',
                getTarget('bsd', { ...fields, test_threads }),
            );
    });

    test('sysroot_image replaces toolchain_image', async () => {
        const sysroot_image: { url: string; sha512: string } = {
            url: 'https://x/a.xz',
            sha512: 'a'.repeat(128),
        };
        const [e]: Entry[] = await getEntries(getBsd({ sysroot_image }));

        expect(e?.sysroot_image).toEqual(sysroot_image);
        expect(e?.toolchain_image).toBe('');
        await expectRejected(
            'exclude each other',
            getBsd({ sysroot_image, toolchain_image: image }),
        );
        await expectRejected(
            'sysroot_image needs',
            getBsd({ sysroot_image: { ...sysroot_image, sha512: 'a' } }),
        );
    });

    test('vm_root, static_link, thread_name and libc_image reach the job', async () => {
        const toolchain_image: string = image;
        const vm_root: { url: string; sha512: string } = {
            url: 'https://x/base.tgz',
            sha512: 'a'.repeat(128),
        };
        const libc_image: { url: string; sha256: string } = {
            url: 'https://x/r.img.zst',
            sha256: 'b'.repeat(64),
        };
        const [e]: Entry[] = await getEntries(
            getBsd({
                toolchain_image,
                min: 'max',
                vm_root,
                static_link: true,
                thread_name: true,
                libc_image,
            }),
        );

        expect(e?.vm?.root).toEqual(vm_root);
        expect(e?.static_link).toBe(true);
        expect(e?.thread_name).toBe(true);
        expect(e?.libc_image).toEqual(libc_image);
        await expectRejected(
            'libc_image needs',
            getBsd({
                toolchain_image,
                libc_image: { ...libc_image, sha256: 'b' },
            }),
        );

        for (const bad of [{ url: 'http://x' }, { sha512: 'a' }])
            await expectRejected(
                'vm_root needs',
                getBsd({ toolchain_image, vm_root: { ...vm_root, ...bad } }),
            );
    });

    test('a VM target runs its tests again on the release min', async () => {
        const toolchain_image: string = image;
        const old: (
            fields: Partial<Target>,
        ) => Promise<Vm | null | undefined> = async (fields) =>
            (await getEntries(getBsd({ toolchain_image, ...fields })))[0]
                ?.old_vm;

        expect(await old({ min: '9.0', vm_cpu: 'c' })).toEqual({
            os: 'netbsd',
            release: '9.0',
            arch: 'x86_64',
            cpu: 'c',
            libs: [],
            root: null,
            uname: '9.0',
        });
        expect((await old({ min_vm: { arch: 'i386' } }))?.arch).toBe('i386');

        for (const min of ['max', '11.1']) {
            expect(await old({ min })).toBeNull();
            await expectRejected(
                'run once',
                getBsd({ toolchain_image, min, min_vm: {} }),
            );
        }
    });

    test('a cloud image starts the guest of min that AnyVM lacks', async () => {
        const image_of_min: VmRoot = { ...lib, url: 'https://x/old.raw.zst' };
        const [e]: Entry[] = await getEntries(
            getBsd({ toolchain_image: image, min_vm: { image: image_of_min } }),
        );

        expect(e?.old_vm?.image).toEqual(image_of_min);
        expect(e?.vm?.image).toBeUndefined();
        await expectRejected(
            'min_vm.image needs',
            getBsd({
                toolchain_image: image,
                min_vm: { image: { ...image_of_min, sha512: 'a' } },
            }),
        );
    });

    test('a newer guest is made one of min by the sets of the OS', async () => {
        const downgrade: Downgrade = { from: '10.0', sets: [lib, lib] };
        const getOld: (fields: Partial<Downgrade>, min_vm?: MinVm) => Target = (
            fields,
            min_vm = {},
        ) =>
            getBsd({
                toolchain_image: image,
                vm_libs: ['lib/libc.so'],
                min: '9.0',
                min_vm: { downgrade: { ...downgrade, ...fields }, ...min_vm },
            });
        const [e]: Entry[] = await getEntries(getOld({}));

        expect(e?.old_vm).toMatchObject({
            release: '9.0',
            uname: '9.0',
            downgrade,
            libs: [],
        });
        expect(e?.vm?.libs).toEqual(['lib/libc.so']);
        expect(e?.old_vm?.mmio).toBeUndefined();

        const [old]: Entry[] = await getEntries(getOld({}, { mmio: true }));

        expect(old?.old_vm?.mmio).toBe(true);
        expect(old?.vm?.mmio).toBeUndefined();
        expect(e?.vm?.downgrade).toBeUndefined();

        for (const from of ['9.0', '8.2', 'new'])
            await expectRejected('is not newer than min', getOld({ from }));

        await expectRejected('needs sets', getOld({ sets: [] }));
        await expectRejected(
            'min_vm.downgrade.sets needs',
            getOld({ sets: [lib, { ...lib, sha512: 'a' }] }),
        );
        await expectRejected(
            'both image and downgrade',
            getOld({}, { image: { ...lib, url: 'https://x/old.raw.zst' } }),
        );
        expect(e?.link_min).toBe(false);

        const linked: Target = { ...getOld({}), link_min: true };

        expect((await getEntries(linked))[0]?.link_min).toBe(true);
        await expectRejected(
            'link_min requires min_vm.downgrade',
            getBsd({ toolchain_image: image, link_min: true }),
        );
    });

    test('a guest gets the QEMU of its architecture', async () => {
        const qemu: VmRoot = { ...lib, url: 'https://x/qemu.tar.zst' };
        const run: (
            qemus: Record<string, VmRoot>,
        ) => Promise<Entry | undefined> = async (qemus) =>
            Object.values(
                await plan(
                    [
                        getBsd({
                            toolchain_image: image,
                            min_vm: { arch: 'i386' },
                        }),
                    ],
                    families,
                    fakeCfg,
                    qemus,
                ),
            )[0];
        const [newest, oldest]: (Entry | undefined)[] = [
            await run({ x86_64: qemu }),
            await run({ i386: qemu }),
        ];

        expect(newest?.vm?.qemu).toEqual(qemu);
        expect(newest?.old_vm?.qemu).toBeUndefined();
        expect(oldest?.vm?.qemu).toBeUndefined();
        expect(oldest?.old_vm?.qemu).toEqual(qemu);
        await expect(run({ x86_64: { ...qemu, sha512: 'a' } })).rejects.toThrow(
            'qemu.x86_64 needs',
        );
    });

    test('min_test_threads of the family is for the release min only', async () => {
        const target: Target = getBsd({ toolchain_image: image });
        const run: (n: number) => Promise<Entry | undefined> = async (n) =>
            (
                await plan(
                    [target],
                    { bsd: { ...families.bsd, min_test_threads: n } },
                    fakeCfg,
                )
            )[target.triple];

        expect((await run(1))?.old_vm?.threads).toBe(1);
        expect((await run(1))?.vm?.threads).toBeUndefined();
        await expect(run(0)).rejects.toThrow('positive whole number');
    });

    test('a chroot on the release min has the base set of min', async () => {
        const toolchain_image: string = image;
        const vm_root: VmRoot = lib;
        const root: VmRoot = { ...lib, url: 'https://x/old.tgz' };
        const [e]: Entry[] = await getEntries(
            getBsd({ toolchain_image, vm_root, min_vm: { root } }),
        );

        expect(e?.vm?.root).toEqual(vm_root);
        expect(e?.old_vm?.root).toEqual(root);
        await expectRejected(
            'requires a min_vm.root',
            getBsd({ toolchain_image, vm_root }),
        );
        await expectRejected(
            'min_vm.root needs',
            getBsd({
                toolchain_image,
                min_vm: { root: { ...root, sha512: 'a' } },
            }),
        );
    });

    test('a paused family gets no entries but its targets are still checked', async () => {
        const paused: Record<string, Family> = {
            linux: { ...families.linux, paused: true },
        };
        const t: Target = getTarget('linux');

        expect(await plan([t], paused, fakeCfg)).toEqual({});

        for (const [message, targets] of [
            ['duplicate', [t, t]],
            ['has no vm', [getTarget('linux', { static_link: true })]],
            ['has no vm', [getTarget('linux', { thread_name: true })]],
            ['has no vm', [getTarget('linux', { link_min: true })]],
        ] as const)
            await expect(plan([...targets], paused, fakeCfg)).rejects.toThrow(
                message,
            );
    });

    test('unknown family is rejected', async () => {
        await expectRejected('unknown family', getTarget('beos'));
    });

    test('duplicate triple is rejected', async () => {
        const t: Target = getTarget('linux');

        await expectRejected('duplicate', t, t);
    });

    test('rustcCfg reads target_os and target_arch from the real rustc', async () => {
        expect(await rustcCfg('aarch64-linux-android')).toEqual({
            os: 'android',
            arch: 'aarch64',
        });
        expect(await rustcCfg('x86_64-unknown-linux-ohos')).toEqual({
            os: 'linux',
            arch: 'x86_64',
        });
    });

    test('rustcCfg fails on an unknown triple', async () => {
        await expect(rustcCfg('nonsense-unknown-nowhere')).rejects.toThrow(
            'failed',
        );
    });
});
