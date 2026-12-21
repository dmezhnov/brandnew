import { expect, test } from 'bun:test';
import { getFileStem } from './one-item/get-file-stem.ts';
import { getFindings } from './one-item/get-findings.ts';
import { getLines } from './one-item/testing/get-lines.ts';

test('names turn into file names', () => {
    for (const [name, stem] of [
        ['CreatedDirs', 'created_dirs'],
        ['report_all', 'report_all'],
        ['MAX_LEN', 'max_len'],
        ['HTTPServer', 'http_server'],
        ['Cli', 'cli'],
    ] as const)
        expect(getFileStem(name)).toBe(stem);
});

test('one item with its impl blocks is fine', () => {
    const text: string = `use std::fmt;

#[derive(Default)]
pub(crate) struct CreatedDirs<T>(Vec<T>);

impl<T: Into<Vec<u8>>> CreatedDirs<T> {
    pub fn keep(self) {}
}

impl<T> Drop for CreatedDirs<T> {
    fn drop(&mut self) {}
}
`;

    expect(getFindings('src/created_dirs.rs', text)).toEqual([]);
});

test('variants of one item for several platforms are one item', () => {
    const text: string =
        '#[cfg(unix)]\nfn sync() {}\n\n#[cfg(windows)]\nfn sync() {}\n';

    expect(getFindings('src/sync.rs', text)).toEqual([]);
});

test('a second item of any kind is reported where it stands', () => {
    for (const second of [
        'fn other() {}',
        'pub(crate) async fn other() {}',
        'pub const fn other() {}',
        'pub unsafe extern "C" fn other() {}',
        'struct Other;',
        'pub enum Other {',
        'pub trait Other {',
        'type Other = u8;',
        'const OTHER: u8 = 1;',
        'static mut OTHER: u8 = 1;',
        'macro_rules! other {',
        'impl Drop for Other {',
    ])
        expect([
            second,
            getLines('src/create.rs', `pub fn create() {}\n${second}\n`),
        ]).toEqual([second, [2]]);
});

test('an item named unlike its file is reported, and so is a file without one', () => {
    expect(getFindings('src/a/create.rs', 'fn make() {}\n')).toEqual([
        {
            line: 1,
            message:
                'make belongs in make.rs: one item per file, named like the file',
        },
    ]);
    expect(getLines('src/create.rs', 'use std::fs;\n')).toEqual([1]);
});

test('lib.rs and mod.rs hold modules only', () => {
    const text: string = 'mod create;\n\npub use create::create;\n';

    expect(getFindings('src/lib.rs', text)).toEqual([]);
    expect(getLines('src/lib.rs', `${text}fn extra() {}\n`)).toEqual([4]);
    expect(getLines('src/a/mod.rs', `${text}struct Extra;\n`)).toEqual([4]);
});

test('commands are not checked', () => {
    const text: string = 'fn a() {}\nfn b() {}\n';

    expect(getFindings('src/bin/new.rs', text)).toEqual([]);
});

test('a Rust test file holds only tests, a helper beside it is one item', () => {
    const tests: string =
        'mod common {\n    pub mod a;\n}\n\n#[test]\nfn a() {}\n\n#[test]\n#[cfg(unix)]\nfn b() {}\n';

    expect(getFindings('tests/cli.rs', tests)).toEqual([]);
    expect(getLines('tests/cli.rs', `${tests}fn c() {}\n`)).toEqual([11]);
    expect(getLines('tests/cli.rs', `${tests}const C: u8 = 1;\n`)).toEqual([
        11,
    ]);
    expect(getFindings('tests/common/a.rs', 'pub fn a() {}\n')).toEqual([]);
    expect(getLines('tests/common/a.rs', 'pub fn b() {}\n')).toEqual([1]);
});
