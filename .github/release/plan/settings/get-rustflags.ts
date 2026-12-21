import { isNewer } from '../../common/is-newer.ts';
import { getReleaseNumbers } from './get-release-numbers.ts';

/**
 * The flags of rustc that the min of a Linux target asks for; "" = none.
 *
 * static: Rust links some musl targets to the system's shared musl by default.
 *
 * ARM, older than glibc 2.23: its loader takes .rel.dyn and .rel.plt for one table when it
 * binds all functions at the start, but the linker puts .ARM.exidx between them, and the
 * program crashes before main. So its functions are bound at their first call.
 */
export function getRustflags(triple: string, min: string): string {
    const glibc: number[] | null = getReleaseNumbers(
        min.replace(/^glibc /, ''),
    );

    if (min === 'static') return '-Ctarget-feature=+crt-static';

    if (
        /^(arm|thumb).*-linux-gnu/.test(triple) &&
        isNewer([2, 23], glibc ?? [])
    )
        return '-Crelro-level=partial -Clink-arg=-Wl,-z,lazy';

    return '';
}
