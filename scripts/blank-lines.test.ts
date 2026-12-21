import { expect, test } from 'bun:test';
import { formatBlankLines } from './blank-lines/format-blank-lines.ts';
import { getBlankLine } from './blank-lines/get-blank-line.ts';
import { inTempDir } from './common/in-temp-dir.ts';

test('a blank line separates kinds and blocks, but not a plain statement from the result', () => {
    const kinds: readonly ['declaration', 'plain', 'block', 'result'] = [
        'declaration',
        'plain',
        'block',
        'result',
    ];

    expect(kinds.map((a) => kinds.map((b) => getBlankLine(a, b)))).toEqual([
        ['free', 'required', 'required', 'required'],
        ['required', 'free', 'required', 'forbidden'],
        ['required', 'required', 'required', 'required'],
        ['required', 'required', 'required', 'free'],
    ]);
});

test('Rust: missing lines are added, extra ones are removed', () => {
    const text: string = `fn f() -> u8 {
    use std::fs;
    let a = 1;
    let b = 2;
    g(a);
    let _ = g(b);
    // about the loop
    for i in 0..a {
        g(i);
    }
    if b > a {
        g(b);

        return a;
    }
    match a {
        1 => {
            g(a);

            b
        }
        _ => a,
    }
}
`;
    const expected: string = `fn f() -> u8 {
    use std::fs;

    let a = 1;
    let b = 2;

    g(a);
    let _ = g(b);

    // about the loop
    for i in 0..a {
        g(i);
    }

    if b > a {
        g(b);
        return a;
    }

    match a {
        1 => {
            g(a);
            b
        }
        _ => a,
    }
}
`;

    expect(formatBlankLines(text)).toBe(expected);
    expect(formatBlankLines(expected)).toBe(expected);
});

test('blank lines inside a group and around a comment stay', () => {
    const text: string = `fn f() -> u8 {
    g(1);

    g(2);

    // the answer
    3
}
`;

    expect(formatBlankLines(text)).toBe(text);
});

test('text in a string is not a statement', () => {
    const text: string =
        'fn f() {\n    g("\n    let a = 1;\n    g(a);\n");\n}\n';

    expect(formatBlankLines(text)).toBe(text);
});

test('a syntax error fails, names the file and leaves it as it was', async () => {
    await inTempDir(async (dir) => {
        const path: string = `${dir}/broken.rs`;

        await Bun.write(path, 'fn f( {\n');

        const r: Bun.SyncSubprocess<'pipe', 'pipe'> = Bun.spawnSync([
            process.execPath,
            `${import.meta.dir}/blank-lines.bun.ts`,
            path,
        ]);

        expect(r.exitCode).toBe(1);
        expect(r.stderr.toString()).toContain(`cannot format ${path}`);
        expect(await Bun.file(path).text()).toBe('fn f( {\n');
    });
});
