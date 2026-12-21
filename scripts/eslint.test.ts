import { expect, test } from 'bun:test';
import { formatBlankLines } from './eslint/testing/format-blank-lines.ts';
import { getItemFindings } from './eslint/testing/get-item-findings.ts';
import { getMessages } from './eslint/testing/get-messages.ts';

test('blank lines: missing ones are added, extra ones are removed', async () => {
    const text = `import { g } from './g.ts';
export default (a: number): number => {
    const b = g(a);
    if (!b) return 0;
    const c = [1, 2].map((i) => {
        g(i);

        return i;
    });
    for (const i of c) {
        g(i);
    }
    // about the loop
    while (g(b)) {
        g(a);
    }
    g(b);
    return b;
};
`;
    const expected = `import { g } from './g.ts';
export default (a: number): number => {
    const b = g(a);

    if (!b) return 0;

    const c = [1, 2].map((i) => {
        g(i);
        return i;
    });

    for (const i of c) {
        g(i);
    }

    // about the loop
    while (g(b)) {
        g(a);
    }

    g(b);
    return b;
};
`;

    expect(await formatBlankLines(text)).toBe(expected);
    expect(await formatBlankLines(expected)).toBe(expected);
});

test('blank lines inside a group and in a string stay', async () => {
    const text =
        'g(1);\n\ng(2);\ng(3);\n\nconst a = 1;\n\nconst s = `\nlet a = 1;\ng(a);\n`;\n';

    expect(await formatBlankLines(text)).toBe(text);
});

test('a file holds one item named like it', async () => {
    const text =
        "import { b } from './b.ts';\n\n// Text.\nexport async function getMsys2Env() {\n    const c = b;\n}\n";

    expect(await getItemFindings('a/get-msys2-env.ts', text)).toEqual([]);
    expect(await getItemFindings('a/env.ts', text)).toEqual([
        '4: getMsys2Env belongs in get-msys2-env.ts: one item per file, named like the file',
    ]);
    expect(await getItemFindings('a/b.ts', "import './c.ts';\n")).toEqual([
        '1: no item named like b.ts',
    ]);
});

test('names turn into file names', async () => {
    for (const [name, stem] of [
        ['CreatedDirs', 'created-dirs'],
        ['MAX_LEN', 'max-len'],
        ['HTTPServer', 'http-server'],
        ['Cli', 'cli'],
    ] as const)
        expect(
            await getItemFindings(`a/${stem}.ts`, `const ${name} = 1;\n`),
        ).toEqual([]);
});

test('a second item of any kind is reported where it stands', async () => {
    for (const second of [
        'function other() {}',
        'export default async function other() {}',
        'export function* other() {}',
        'const other = 1;',
        'let other = 1;',
        'const { other } = object;',
        'export type Other = string;',
        'interface Other {}',
        'export abstract class Other {}',
        'const enum Other {}',
        'namespace Other {}',
    ]) {
        const text = `export const FIRST = 1;\n${second}\n`;

        for (const [path, lines] of [
            ['a/first.ts', [2]],
            ['a/first.test.ts', [1, 2]],
            ['a/first.bun.ts', [1, 1, 2]],
        ] as const) {
            const findings = await getItemFindings(path, text);

            expect([second, path, findings.map((f) => parseInt(f))]).toEqual([
                second,
                path,
                [...lines],
            ]);
        }
    }
});

test('a script holds only main, a test file only tests', async () => {
    const main =
        'async function main() {}\n\nif (import.meta.main) await main();\n';
    const tests =
        "import { a } from './a/a.ts';\n\nafterEach(a);\n\ntest('a', () => {\n    const b = a();\n});\n";

    expect(await getItemFindings('a/a.bun.ts', main)).toEqual([]);
    expect(await getItemFindings('a/a.bun.ts', 'await run();\n')).toEqual([
        '1: a script needs a function main',
    ]);
    expect(await getItemFindings('a/a.test.ts', tests)).toEqual([]);
});

test('a function needs a comment that editors show', async () => {
    const message =
        'a function needs a /** */ comment: editors show it on hover';

    for (const item of [
        'function a() {}',
        'export async function a() {}',
        'export default function a() {}',
        'export default () => 1;',
        'const a = () => 1;',
        'export const a: A = async (b) => b;',
        'const a = function () {};',
    ])
        for (const [above, findings] of [
            ['/** Text. */', []],
            ['/**\n * Text.\n */', []],
            ['', [message]],
            ['// Text.', [message]],
            ['/* Text. */', [message]],
            ['/** */', [message]],
            ['/** Text. */\nb();', [message]],
        ] as const) {
            const found = await getMessages(
                ['local/function-docs'],
                'a/a.ts',
                `${above}\n${item}\n`,
            );

            expect([
                item,
                above,
                found.map((f) => f.replace(/^\d+: /, '')),
            ]).toEqual([item, above, [...findings]]);
        }
});

test('nested functions and methods need one, local arrows and values do not', async () => {
    const text = `const a = 1;
/** Text. */
function b() {
    const c = () => a;
    function d() {}
    return [c, d];
}
/** Text. */
class E {
    f() {}
}
b();
`;
    const found = await getMessages(['local/function-docs'], 'a/a.ts', text);

    expect(found.map((f) => parseInt(f))).toEqual([5, 10]);
});
