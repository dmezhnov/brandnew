import { expect, test } from 'bun:test';
import { getFindings } from './function-docs/get-findings.ts';

test('a doc comment documents a function, also above attributes and comments', () => {
    for (const above of [
        '/// Text.',
        '/// Text.\n///',
        '/** Text. */',
        '/// Text.\n#[cfg(unix)]\n#[test]',
        '/// Text.\n// A note.',
    ])
        expect([
            above,
            getFindings('src/a.rs', `${above}\nfn a() {}\n`),
        ]).toEqual([above, []]);
});

test('anything else does not', () => {
    for (const above of [
        '',
        '// Text.',
        '//// Text.',
        '/* Text. */',
        '//! Text.',
        '///',
        '#[test]',
        '/// Text.\nstruct A;',
        '/// Text.\nfn b() {}',
    ]) {
        const line: number = above.split('\n').length + 1;

        expect([
            above,
            getFindings('src/a.rs', `${above}\nfn a() {}\n`),
        ]).toEqual([
            above,
            [
                {
                    line,
                    message:
                        'a needs a doc comment (///): editors show it on hover',
                },
            ],
        ]);
    }
});

test('every kind of function is checked where it stands', () => {
    const text: string = `pub(crate) async fn a() {
    fn b() {}
}

impl A {
    pub fn c(&self) {}
}

trait B {
    fn d();
}

mod e {
    pub const unsafe fn f() {}
}
`;

    expect(getFindings('src/a.rs', text).map((f) => f.line)).toEqual([
        1, 2, 6, 10, 14,
    ]);
});

test('other items and closures are not checked', () => {
    const text: string =
        'struct A;\n\nconst B: u8 = 1;\n\n/// Text.\nfn c() {\n    let d = || 1;\n}\n';

    expect(getFindings('src/a.rs', text)).toEqual([]);
});

test('mod.rs and lib.rs need a comment of their own, other files do not', () => {
    const missing: { line: number; message: string }[] = [
        {
            line: 1,
            message:
                'the module needs a doc comment (//!): editors show it on hover',
        },
    ];

    for (const [path, above, findings] of [
        ['src/a/mod.rs', '//! Text.', []],
        ['src/lib.rs', '//! Text.', []],
        ['src/a/mod.rs', '/*! Text. */', []],
        ['src/a/mod.rs', '', missing],
        ['src/lib.rs', '', missing],
        ['src/a/mod.rs', '// Text.', missing],
        ['src/a/mod.rs', '/// Text.', missing],
        ['src/a/mod.rs', '//!', missing],
        ['src/a/b.rs', '', []],
        ['src/a/my_mod.rs', '', []],
    ] as const)
        expect([path, above, getFindings(path, `${above}\nmod b;\n`)]).toEqual([
            path,
            above,
            [...findings],
        ]);
});
