// What a program asks of the system it starts on.
export type Needs = {
    libs: string[]; // names of the shared libraries
    versions: Map<string, number[]>; // the newest of each kind in VERSION_KINDS
};
