import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Vm } from '../../test/vm-tests/vm.ts';
import type { LibcImage } from './libc-image.ts';

export type Entry = {
    triple: string;
    tier: number;
    runner: string;
    os: string;
    arch: string;
    dt_flags_1: string; // comma-separated; "" = leave the binaries as linked
    old_image: string; // "" = no second test run
    msys2: string; // "" = the runner already has the linker
    zig_sibling: string; // "" = the action supports the target itself
    zig_target: string; // --target of cargo-zigbuild: triple[.glibc]; "" = plain cargo
    test_runner: string; // "" = plain cargo test
    toolchain_image: string; // "" = the job has another source of the linker
    sysroot_image: VmRoot | null; // null = toolchain_image has the libraries
    static_link: boolean;
    libc_image: LibcImage | null; // null = the toolchain's own C library
    vm: Vm | null; // null = no VM
};
