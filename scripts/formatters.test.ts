import { test } from 'bun:test';
import { expectOneChange } from './formatters/testing/expect-one-change.ts';
import { getFormatters } from './formatters/testing/get-formatters.ts';

test.each(await getFormatters('rust'))(
    '$name changes a Rust file, not the one its mod names',
    (formatter) =>
        expectOneChange(
            formatter,
            'rs',
            'mod other;',
            'fn f() {\nlet a = 1;\ng(a);\n}\n',
        ),
);

test.each(await getFormatters('typescript'))(
    '$name changes a TypeScript file, not the one it imports',
    (formatter) =>
        expectOneChange(
            formatter,
            'ts',
            "import './other.ts';",
            'function f() {\nconst a = 1;\nf(a)\n}\n',
        ),
);
