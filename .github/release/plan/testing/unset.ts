import { libs } from './libs.ts';

// The fields of an entry whose target sets none of them.
export const unset = {
    min: '10.0',
    built_for: '',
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
    libc_image: null,
    sysroot_image: null,
    vm: null,
};
