import { run } from '../../../../scripts/common/run.ts';
import { getSudo } from './get-sudo.ts';
import type { Plan } from './plan.ts';

/**
 * Carries out the plan under root: removes the listed entries and copies the replacements
 * from the directory from.
 */
export async function applyPlan(
    plan: Plan,
    from: string,
    root: string,
): Promise<void> {
    const sudo: string[] = await getSudo(root);

    for (const p of [...plan.copy, ...plan.remove])
        await run(Bun.$`${sudo} rm -f ${root}${p}`, `rm ${root}${p}`);

    for (const p of plan.copy)
        await run(Bun.$`${sudo} cp -a ${from}${p} ${root}${p}`, `cp ${p}`);
}
