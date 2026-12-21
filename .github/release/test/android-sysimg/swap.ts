import { run } from '../../../../scripts/common/run.ts';
import { applyPlan } from './apply-plan.ts';
import { DIRS } from './dirs.ts';
import { dumpDir } from './dump-dir.ts';
import { entries } from './entries.ts';
import { getPlan } from './get-plan.ts';
import type { Plan } from './plan.ts';

/** Replaces the entries under <root> by those of the ext4 image <img>; returns the plan. */
export async function swap(
    img: string,
    root: string,
    work: string,
): Promise<Plan> {
    const dump: string = `${work}/image-root`;

    await run(Bun.$`rm -rf ${dump}`, 'clean');
    await run(Bun.$`mkdir -p ${dump}`, 'mkdir');
    for (const dir of DIRS) await dumpDir(img, dir, dump);

    const plan: Plan = getPlan(
        await entries(root),
        new Set(await entries(dump)),
    );

    await applyPlan(plan, dump, root);
    await run(Bun.$`rm -rf ${dump}`, 'clean');
    return plan;
}
