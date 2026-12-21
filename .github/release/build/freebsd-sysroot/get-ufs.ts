import { UFS } from './ufs.ts';

/** First sector and length in sectors of the label's first UFS partition. */
export function getUfs(label: DataView): [number, number] {
    const count: number = Math.min(label.getUint16(138, true), 8);

    for (let p: number = 0; p < count; p++) {
        const at: number = 148 + p * 16;

        if (label.getUint8(at + 12) === UFS)
            return [label.getUint32(at + 4, true), label.getUint32(at, true)];
    }

    throw new Error('the FreeBSD slice has no UFS partition');
}
