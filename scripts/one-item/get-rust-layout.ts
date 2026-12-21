import type { Layout } from './layout.ts';

/** What a Rust file may hold, by its path; null for a file that is not checked. */
export function getRustLayout(path: string): Layout | null {
    const m: RegExpMatchArray | null = path.match(
        /(?:^|\/)(src|tests)\/(?:(.*)\/)?([^/]+)\.rs$/,
    );

    if (!m) return null;

    const [, root, dir = '', stem = '']: RegExpMatchArray = m;

    if (root === 'src' && /^bin(\/|$)/.test(dir)) return null;
    else if (root === 'tests' && !dir) return { holds: 'tests' };
    else if (stem === 'lib' || stem === 'mod') return { holds: 'modules' };
    else return { holds: 'item', stem };
}
