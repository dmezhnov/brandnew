import { getTarget } from '../../testing/get-target.ts';

export const samples = {
    linux: getTarget('linux', { triple: 'arm-unknown-linux-gnu' }),
    linuxPc: getTarget('linux', { triple: 'arm-pc-linux-gnu' }),
    bsd: getTarget('bsd', { triple: 'x86_64-unknown-netbsd' }),
};
