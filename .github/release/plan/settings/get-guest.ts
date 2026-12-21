import type { Entry } from '../config/entry.ts';
import type { Family } from '../config/family.ts';
import { getPinned } from './get-pinned.ts';
import { getTestThreads } from './get-test-threads.ts';
import type { Target } from '../config/target.ts';

/** The VM that tests the target: required in a family with vm, rejected elsewhere. */
export function getGuest(t: Target, family: Family): Entry['vm'] {
    if (family.vm) {
        if (!t.vm_arch)
            throw new Error(`${t.triple}: its family requires vm_arch`);

        return {
            ...family.vm,
            arch: t.vm_arch,
            cpu: t.vm_cpu ?? '',
            libs: t.vm_libs ?? [],
            root: getPinned(t, 'vm_root'),
            threads: getTestThreads(t),
        };
    } else if (
        t.vm_arch ||
        t.vm_cpu ||
        t.vm_libs ||
        t.vm_root ||
        t.min_vm ||
        t.test_threads !== undefined ||
        t.static_link ||
        t.thread_name ||
        t.link_min ||
        t.sysroot_image ||
        t.libc_image
    ) {
        throw new Error(
            `${t.triple}: vm_*, min_vm, test_threads, static_link, thread_name, link_min, sysroot_image or libc_image set, but family "${t.family}" has no vm`,
        );
    } else {
        return null;
    }
}
