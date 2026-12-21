export type Cfg = (triple: string) => Promise<{ os: string; arch: string }>;
