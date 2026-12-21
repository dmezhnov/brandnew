import type { Downgrade } from './downgrade/downgrade.ts';
import type { VmRoot } from './vm-root.ts';

export type Vm = {
    os: string;
    release: string;
    cpus?: number; // absent = AnyVM's default
    arch: string;
    cpu: string; // "" = AnyVM's default
    libs: string[]; // libraries of the sysroot the guest lacks
    root: VmRoot | null; // the OS files of the target's own architecture; null = the guest's
    image?: VmRoot; // the cloud image that starts the guest; absent = AnyVM's own
    downgrade?: Downgrade; // makes the guest from a newer one; absent = the guest is of release
    mmio?: boolean; // the guest has no driver for a disk and a network card on the PCI bus
    uname?: string; // the release that uname of the guest must name; absent = not checked
    qemu?: VmRoot; // a QEMU of our own that runs the guest; absent = AnyVM's
    console?: string; // the guest's console, to which the tests write; absent = AnyVM's output
    threads?: number; // tests at once; absent = as many as the guest has CPUs
};
