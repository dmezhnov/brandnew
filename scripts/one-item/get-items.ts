import { getImplType } from './get-impl-type.ts';
import { IMPL } from './impl.ts';
import { isTest } from './is-test.ts';
import type { Item } from './item.ts';
import { RUST_ITEM } from './rust-item.ts';

/** The top-level items of a file, and the types its impl blocks are for. */
export function getItems(text: string): Item[] {
    const lines = text.split('\n');

    return lines.flatMap((line, i) => {
        const isImpl = IMPL.test(line);
        const name = isImpl ? getImplType(line) : line.match(RUST_ITEM)?.[1];

        if (name === undefined) return [];
        return [{ line: i + 1, name, isImpl, isTest: isTest(lines, i) }];
    });
}
