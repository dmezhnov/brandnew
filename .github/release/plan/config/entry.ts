import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Vm } from '../../test/vm-tests/vm.ts';
import type { LibcImage } from './libc-image.ts';

export type Entry = {
    triple: string;
    tier: number;
    runner: string;
    os: string;
    arch: string;
    min: string; // oldest OS version the tests run on; "max" = the newest one only, "static" = any Linux
    max: string; // newest OS version the tests run on, as README names it; "" = not named, or the release of vm
    glibcs: string; // the glibc of min and of max, "2.17,2.43"; "" = not a Linux gnu target
    built_for: string; // oldest macOS the programs may ask for; "" = min
    min_runner: string; // GitHub runner that runs the tests again on min; "" = not a macOS target
    min_iso: VmRoot | null; // installation disk of min; null = no second test run in the shared VM
    libs: string[]; // globs of the libraries that are a part of the system
    dt_flags_1: string; // comma-separated; "" = leave the binaries as linked
    old_image: string; // "" = not an Android target
    min_libs: VmRoot[]; // packages with the glibc of min; [] = min is no glibc
    old_runner: string; // runs the tests again on min; "" = no second test run
    msys2: string; // "" = the runner already has the linker
    zig_sibling: string; // "" = the action supports the target itself
    zig_target: string; // --target of cargo-zigbuild: triple[.glibc]; "" = the linker of the action or of toolchain_image
    rustflags: string; // flags of rustc that min asks for
    test_runner: string; // "" = plain cargo test
    toolchain_image: string; // "" = the job has another source of the linker
    sysroot_image: VmRoot | null; // null = toolchain_image has the libraries
    static_link: boolean;
    thread_name: boolean;
    link_min: boolean;
    libc_image: LibcImage | null; // null = the toolchain's own C library
    vm: Vm | null; // null = no VM
    old_vm: Vm | null; // runs the tests again on min; null = no second test run in a VM
};
