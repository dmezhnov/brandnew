// A base set (.tgz) of the guest OS for another architecture its kernel also runs:
// the tests then run in a chroot with that set.
export type VmRoot = { url: string; sha512: string };
