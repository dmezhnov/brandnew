export type Row = {
    system: string;
    oldest: string; // version the tests run on; '-' = none is named
    newest: string;
    archs: string[];
};
