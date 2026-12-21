import type { Target } from '../config/target.ts';

/** Whether the target is linked with the libraries of min; they come from the sets of min. */
export function getLinkMin(t: Target): boolean {
    if (t.link_min && !t.min_vm?.downgrade)
        throw new Error(`${t.triple}: link_min requires min_vm.downgrade`);

    return t.link_min ?? false;
}
