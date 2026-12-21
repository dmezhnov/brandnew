import { describe, expect, test } from 'bun:test';
import { checkAndroid } from './check-android.ts';
import { checkRelease } from './check-release.ts';
import { checkVersion } from './check-version.ts';
import { checkWindows } from './check-windows.ts';

describe('newest version the tests run on', () => {
    test('Windows for PCs is told by its version', () => {
        const product: string = 'Windows 10 Enterprise';

        expect(() => checkWindows(product, '25H2', '11 25H2')).not.toThrow();
        expect(() => checkWindows(product, '26H2', '11 25H2')).toThrow(
            'this is Windows 10 Enterprise 26H2, expected 11 25H2',
        );
        expect(() => checkWindows(product, '', '11 25H2')).toThrow('expected');
        expect(() =>
            checkWindows(product, '24H2', 'Server 2025 (11 24H2)'),
        ).toThrow('expected');
    });

    test('a server is told by its name too', () => {
        const max: string = 'Server 2025 (11 24H2)';

        expect(() =>
            checkWindows('Windows Server 2025 Datacenter', '24H2', max),
        ).not.toThrow();
        expect(() =>
            checkWindows('Windows Server 2028 Datacenter', '24H2', max),
        ).toThrow('expected');
        expect(() =>
            checkWindows('Windows Server 2025 Datacenter', '24H2', '11 24H2'),
        ).toThrow('expected');
    });

    test('Android is told by the image the action takes', () => {
        const script: string = '    img_api_level=24\n  x="${img_api_level}"\n';

        expect(() => checkAndroid(script, '7.0')).not.toThrow();
        expect(() => checkAndroid(script, '5.0')).toThrow(
            'API 24, Android 7.0, expected 5.0',
        );
        expect(() => checkAndroid('img_api_level=99\n', '7.0')).toThrow(
            'Android unknown',
        );
        expect(() => checkAndroid('', '7.0')).toThrow('0 API levels');
    });

    test('a release is told by its first numbers', () => {
        for (const version of ['3.6', '3.6.12-1.x86_64\n', '3.6-1'])
            expect(() => checkRelease('A', version, '3.6')).not.toThrow();

        for (const version of ['3.60', '3.7.1', '3', ''])
            expect(() => checkRelease('A', version, '3.6')).toThrow(
                'expected 3.6',
            );
    });

    test('Wine and a glibc are not checked here, an unknown system is an error', async () => {
        const e: Parameters<typeof checkVersion>[0] = {
            os: 'windows',
            max: 'Server 2025 (11 24H2)',
            glibcs: '',
            runner: 'ubuntu-24.04',
        };

        expect(await checkVersion(e)).toContain('Wine');
        expect(
            await checkVersion({ ...e, os: 'linux', glibcs: '2.17,2.43' }),
        ).toContain('glibc');
        expect(await checkVersion({ ...e, max: '' })).toContain('no newest');
        await expect(checkVersion({ ...e, os: 'plan9' })).rejects.toThrow(
            'plan9',
        );
    });
});
