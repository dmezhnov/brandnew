/** A clone of an origin whose main and tag `v0.1.0` are at the commit `released`. */
export type Repo = {
    dir: string;
    released: string;
    git: (...args: string[]) => Promise<string>;
    commit: (...args: string[]) => Promise<string>;
};
