import { expect, test } from 'bun:test';
import { runWithFakeCargo } from './testing/run-with-fake-cargo.ts';

test.each([
    ['', 'cargo build|gcc|1'],
    [
        's390x-unknown-linux-gnu.2.17',
        'cargo-zigbuild build --target s390x-unknown-linux-gnu.2.17||1',
    ],
])('zig target "%s": %s', async (zig, expected) => {
    expect(await runWithFakeCargo(zig)).toEqual({
        out: `${expected}\n`,
        code: 3,
    });
});
