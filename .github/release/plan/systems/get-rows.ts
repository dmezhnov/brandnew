import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { getFamily } from '../get-family.ts';
import { getArch } from './get-arch.ts';
import { getSystem } from './get-system.ts';
import type { Row } from './row.ts';

/** One row for every system with its versions, in the order of the families; older versions first. */
export function getRows(
    targets: Target[],
    families: Record<string, Family>,
): Row[] {
    const order: string[] = Object.keys(families);
    const all: (Omit<Row, 'archs'> & { triple: string; family: string })[] =
        targets.map((t) => ({
            ...getSystem(t, getFamily(t, families)),
            triple: t.triple,
            family: t.family,
        }));

    all.sort(
        (a, b) =>
            order.indexOf(a.family) - order.indexOf(b.family) ||
            a.system.localeCompare(b.system, 'en') ||
            a.oldest.localeCompare(b.oldest, 'en', { numeric: true }) ||
            a.newest.localeCompare(b.newest, 'en', { numeric: true }) ||
            a.triple.localeCompare(b.triple, 'en'),
    );

    const rows: Row[] = [];

    for (const { system, oldest, newest, triple } of all) {
        const isAmbiguous: boolean = all.some(
            (other) =>
                other.system === system &&
                (other.oldest !== oldest || other.newest !== newest) &&
                getArch(other.triple, false) === getArch(triple, false),
        );
        const arch: string = getArch(triple, isAmbiguous);
        const last: Row | undefined = rows.at(-1);

        if (
            last?.system !== system ||
            last.oldest !== oldest ||
            last.newest !== newest
        ) {
            rows.push({ system, oldest, newest, archs: [arch] });
        } else if (!last.archs.includes(arch)) {
            last.archs.push(arch);
        }
    }

    return rows;
}
