import { expect, test } from 'bun:test';
import { getRootCommand } from './get-root-command.ts';

test('sudo gets what the tests need and no secrets', () => {
    const env = {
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
