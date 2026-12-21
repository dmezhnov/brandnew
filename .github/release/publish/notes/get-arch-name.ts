import { getAbi } from './get-abi.ts';

/** The architecture of a target as the table names it, with the ABI where one architecture has several. */
export function getArchName(triple: string): string {
    const arch: string = triple.split('-')[0] ?? '';
    const abi: string = getAbi(triple, arch);

    return abi ? `${arch} (${abi})` : arch;
}
