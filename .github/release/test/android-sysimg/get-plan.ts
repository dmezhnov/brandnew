import type { Plan } from './plan.ts';

/**
 * Pure: which installed entries the image replaces and which it does not have.
 * Throws when the loader or libc would not come from the image.
 */
export function getPlan(installed: string[], inImage: Set<string>): Plan {
    const plan: Plan = { copy: [], remove: [] };

    for (const path of installed) {
        if (path.endsWith('/libc++_shared.so')) continue;

        if (inImage.has(path)) plan.copy.push(path);
        else plan.remove.push(path);
    }

    for (const [what, re] of [
        ['loader (bin/linker or linker64)', /^\/bin\/linker(64)?$/],
        ['libc (lib/libc.so or lib64/libc.so)', /^\/lib(64)?\/libc\.so$/],
    ] as const)
        if (!plan.copy.some((p) => re.test(p)))
            throw new Error(`no ${what} installed that the image replaces`);

    return plan;
}
