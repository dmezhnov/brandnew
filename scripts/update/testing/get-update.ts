import type { Update } from '../update.ts';

/** An update of the dependency `a` from 1.0.1 to 1.0.2 in the file, with other fields. */
export function getUpdate(
    packageFile: string,
    fields: Partial<Update> = {},
): Update {
    return {
        packageFile,
        depName: 'a',
        currentValue: '1.0.1',
        newValue: '1.0.2',
        ...fields,
    };
}
