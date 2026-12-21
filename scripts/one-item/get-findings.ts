import type { Finding } from './finding.ts';
import { getItemFindings } from './get-item-findings.ts';
import { getItems } from './get-items.ts';
import { getRustLayout } from './get-rust-layout.ts';
import { getStrayFindings } from './get-stray-findings.ts';
import type { Item } from './item.ts';
import type { Layout } from './layout.ts';

/** The items of a Rust file that belong elsewhere, or that it lacks. */
export function getFindings(path: string, text: string): Finding[] {
    const layout: Layout | null = getRustLayout(path);

    if (!layout) return [];

    const items: Item[] = getItems(text);

    if (layout.holds === 'item') return getItemFindings(items, layout.stem);
    else
        return getStrayFindings(
            items.filter((i) => !(layout.holds === 'tests' && i.isTest)),
            layout.holds,
        );
}
