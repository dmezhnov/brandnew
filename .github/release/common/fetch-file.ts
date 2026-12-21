/** Downloads a file; an answer other than the file is an error. */
export async function fetchFile(url: string): Promise<ArrayBuffer> {
    const r: Response = await fetch(url);

    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return await r.arrayBuffer();
}
