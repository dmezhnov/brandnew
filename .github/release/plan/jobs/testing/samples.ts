import type { Target } from '../../config/target.ts';
import { getTarget } from '../../testing/get-target.ts';

export const samples: { linux: Target; linuxPc: Target; bsd: Target } = {
    linux: getTarget('linux', {
        triple: 'arm-unknown-linux-musl',
        min: 'static',
    }),
    linuxPc: getTarget('linux', { triple: 'arm-pc-linux-musl', min: 'static' }),
    bsd: getTarget('bsd', { triple: 'x86_64-unknown-netbsd' }),
};
