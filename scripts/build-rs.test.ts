import { expect, test } from 'bun:test';
import { getLinkArgs } from './build-rs/testing/get-link-args.ts';

test('msvc programs take the C runtime from static libraries, but ucrt', async () => {
    const args: string[] = await getLinkArgs('msvc', 'fxsr,sse,sse2');

    expect(args.toSorted()).toEqual([
        '/DEFAULTLIB:libcmt.lib',
        '/DEFAULTLIB:libvcruntime.lib',
        '/DEFAULTLIB:ucrt.lib',
        '/NODEFAULTLIB:libucrt.lib',
        '/NODEFAULTLIB:msvcrt.lib',
        '/NODEFAULTLIB:vcruntime.lib',
    ]);
});

test.each([
    ['msvc with +crt-static', 'msvc', 'crt-static,fxsr'],
    ['gnu', 'gnu', 'fxsr'],
    ['a target without an environment', '', ''],
])('%s gets no linker arguments', async (_, env, features) => {
    expect(await getLinkArgs(env, features)).toEqual([]);
});
