import type { Entry } from '../config/entry.ts';
import { libs } from './libs.ts';

// The fields of an entry whose target sets none of them.
export const unset: Omit<
    Entry,
    'triple' | 'tier' | 'runner' | 'os' | 'arch' | 'dt_flags_1'
> = {
    min: '10.0',
    max: '',
    glibcs: '',
    built_for: '',
    min_runner: '',
    min_iso: null,
    libs,
    old_image: '',
    min_libs: [],
    old_runner: '',
    msys2: '',
    zig_sibling: '',
    zig_target: '',
    rustflags: '',
    test_runner: '',
    toolchain_image: '',
    static_link: false,
    thread_name: false,
    link_min: false,
    libc_image: null,
    sysroot_image: null,
    vm: null,
    old_vm: null,
};
