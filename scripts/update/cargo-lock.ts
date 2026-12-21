/** The part of Cargo.lock that names the packages. */
export type CargoLock = { package: { name: string; version: string }[] };
