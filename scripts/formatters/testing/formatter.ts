export type Formatter = {
    name: string;
    run: string;
    stdin?: boolean;
    success_codes: number[];
};
