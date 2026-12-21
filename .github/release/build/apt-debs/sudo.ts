export const sudo: string[] = process.getuid?.() === 0 ? [] : ['sudo'];
