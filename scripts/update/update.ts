/** One new version that Renovate found; the names of the fields are its own. */
export type Update = {
    packageFile: string;
    depName: string;
    depType?: string;
    currentValue?: string;
    currentDigest?: string;
    replaceString?: string;
    newValue?: string;
    newDigest?: string;
};
