export const sudo = process.getuid?.() === 0 ? [] : ['sudo'];
