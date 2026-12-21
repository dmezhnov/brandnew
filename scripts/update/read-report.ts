import type { Report } from './report.ts';
import type { Update } from './update.ts';

/**
 * The updates in a report of Renovate. Of several versions of a dependency, such as the next
 * minor and the next major one, the last is the newest. `only` leaves one dependency. One that
 * Renovate could not look up is an error, else it would seem up to date.
 */
export function readReport(report: Report, only = ''): Update[] {
    const files = Object.values(report.repositories).flatMap((repository) =>
        Object.values(repository.packageFiles ?? {}).flat(),
    );
    const deps = files.flatMap(({ packageFile, deps: found }) =>
        found.map((dep) => ({ ...dep, packageFile })),
    );
    const chosen = deps.filter((dep) => !only || dep.depName === only);

    if (!chosen.length)
        throw new Error(
            only
                ? `there is no dependency ${only}`
                : 'Renovate found no dependencies',
        );

    const warnings = chosen.flatMap((dep) => dep.warnings ?? []);

    if (warnings.length)
        throw new Error(warnings.map(({ message }) => message).join('\n'));

    return chosen.flatMap(({ updates, ...dep }) =>
        (updates ?? []).slice(-1).map((update) => ({ ...dep, ...update })),
    );
}
