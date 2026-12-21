/** The number in hexadecimal with the 0x prefix. */
export function getHex(n: number): string {
    return `0x${n.toString(16)}`;
}
