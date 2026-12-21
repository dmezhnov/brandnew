import type { Finding } from './finding.ts';
import { getItemFindings } from './get-item-findings.ts';
import { getItems } from './get-items.ts';
import { getRustLayout } from './get-rust-layout.ts';
import { getStrayFindings } from './get-stray-findings.ts';

/** The items of a Rust file that belong elsewhere, or that it lacks. */
export function getFindings(path: string, text: string): Finding[] {
    const layout = getRustLayout(path);

    if (!layout) return [];

    const items = getItems(text);

    if (layout.holds === 'item') return getItemFindings(items, layout.stem);
    else
        return getStrayFindings(
            items.filter((i) => !(layout.holds === 'tests' && i.isTest)),
            layout.holds,
        );
}
