/** Downloads a text; any status but success is an error. */
export async function readText(url: string): Promise<string> {
    const r: Response = await fetch(url);

    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return r.text();
}
