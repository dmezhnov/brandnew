import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { LibcImage } from './libc-image.ts';
import type { MinVm } from './min-vm.ts';

export type Target = {
    triple: string;
    tier: number;
    family: string;
    runner?: string;
    min?: string; // oldest OS version the tests run on
    max?: string; // the newest version the tests run on, for README, where it is not the family's
    min_runner?: string; // GitHub runner with the min of a macOS target
    built_for?: string; // oldest macOS the programs may ask for, older than min
    old_image?: string; // URL of a system image of the oldest supported version
    min_libs?: VmRoot[]; // packages with the glibc of min
    msys2?: string; // MSYS2 environment whose gcc links the target (Windows runners)
    zig_sibling?: string; // supported target the CI action is set up for
    test_runner?: string; // runner script of .github/release that runs cargo test
    toolchain_image?: string; // image that holds the target's linker and sysroot
    sysroot_image?: VmRoot; // OS image with the libraries, where no toolchain_image exists
    vm_arch?: string; // architecture of the VM that tests the target
    vm_cpu?: string; // QEMU CPU model of that VM
    vm_libs?: string[]; // sysroot libraries the guest lacks
    vm_root?: VmRoot; // base set of the target's architecture, for a chroot in the guest
    min_vm?: MinVm; // the VM with the release min, where it is not the same but older
    test_threads?: number; // how many tests run at once in that VM
    static_link?: boolean; // link a fully static program
    thread_name?: boolean; // min has no pthread_setname_np: link one of our own
    link_min?: boolean; // link with the libraries of min, from the sets of min_vm.downgrade
    libc_image?: LibcImage; // disk image whose C library replaces the toolchain's
};
