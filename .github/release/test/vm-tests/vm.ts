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
    uname?: string; // the release that uname of the guest must name; absent = not checked
    threads?: number; // tests at once; absent = as many as the guest has CPUs
};
