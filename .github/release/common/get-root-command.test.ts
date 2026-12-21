import { expect, test } from 'bun:test';
import { getRootCommand } from './get-root-command.ts';

test('sudo gets what the tests need and no secrets', () => {
    const env: {
        PATH: string;
        QEMU_LD_PREFIX: string;
        BRANDNEW_TESTS_AS_ROOT: string;
        GITHUB_TOKEN: string;
    } = {
        PATH: '/a b:/c',
        QEMU_LD_PREFIX: '/sysroot',
        BRANDNEW_TESTS_AS_ROOT: 'true',
        GITHUB_TOKEN: 'secret',
    };

    expect(getRootCommand(['qemu', '/t', 'a b'], env)).toEqual([
        'sudo',
        '-n',
        'env',
        'PATH=/a b:/c',
        'QEMU_LD_PREFIX=/sysroot',
        'BRANDNEW_TESTS_AS_ROOT=true',
        'qemu',
        '/t',
        'a b',
    ]);
});
