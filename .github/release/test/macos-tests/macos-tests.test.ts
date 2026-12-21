import { expect, test } from 'bun:test';
import { checkMacos } from './check-macos.ts';

test('only a release of min will do', () => {
    for (const version of ['15', '15.7.3\n'])
        expect(() => checkMacos(version, '15')).not.toThrow();

    for (const version of ['26.1', '14.8', '150.1', ''])
        expect(() => checkMacos(version, '15')).toThrow('expected 15');
});
