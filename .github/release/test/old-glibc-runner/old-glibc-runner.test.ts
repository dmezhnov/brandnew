import { expect, test } from 'bun:test';
import { getCommand } from './get-command.ts';

test('the program runs as the user, with the old root as its /', () => {
    expect(
        getCommand('/r', '1001', '100', ['/t/cli-1', '--nocapture']),
    ).toEqual([
        'unshare',
        '--mount',
        '--root=/r',
        '--wd=/t',
        '--mount-proc',
        '--setgid=100',
        '--setuid=1001',
        '--',
        '/t/cli-1',
        '--nocapture',
    ]);
});
