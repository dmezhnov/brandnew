/** The part of bun.lock that names the packages: name@version comes first in each. */
export type BunLock = { packages: Record<string, [string]> };
