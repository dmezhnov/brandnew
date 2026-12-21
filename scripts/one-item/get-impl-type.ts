import { GENERICS } from './generics.ts';
import { IMPL } from './impl.ts';

/** The type an impl block is for: the last path segment, without generics. */
export function getImplType(line: string): string | undefined {
    const head: string = line.replace(GENERICS, '').replace(IMPL, '');
    const type: string = head.split(' for ').at(-1) ?? '';

    return type.match(/(\w+)\s*(?:\{|where\b|$)/)?.[1];
}
