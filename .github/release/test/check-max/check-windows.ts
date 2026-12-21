/**
 * Fails unless max, such as "Server 2025 (11 24H2)" or "11 25H2", names this Windows.
 * Windows 11 calls itself Windows 10 in its product name, so only a server is told by it.
 */
export function checkWindows(
    product: string,
    display: string,
    max: string,
): void {
    const server: string = product.match(/Server \d+/)?.[0] ?? '';
    const isServer: boolean = max.startsWith('Server ');
    const isSame: boolean = server ? max.startsWith(`${server} `) : !isServer;

    if (!display || !isSame || !max.replace(')', '').endsWith(` ${display}`))
        throw new Error(`this is ${product} ${display}, expected ${max}`);
}
