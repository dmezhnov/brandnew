/** The name of an item's file, without the extension. */
export const getFileStem: (name: string) => string = (name: string): string =>
    name
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
        .replaceAll('_', '-')
        .toLowerCase();
