/** The exit status the guest wrote; QEMU exits 0 even when the guest panicked first. */
export function getStatus(text: string): number {
    const s: string = text.replaceAll('\r', '').trim();

    if (/^[0-9]{1,3}$/.test(s) && Number(s) <= 255) return Number(s);
    else
        throw new Error(`x32 guest did not report a valid exit status: "${s}"`);
}
