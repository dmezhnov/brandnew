/** A line of cargo's JSON output about a built program. */
export function getArtifactLine(test: boolean, executable: string): string {
    return JSON.stringify({
        reason: 'compiler-artifact',
        profile: { test },
        executable,
    });
}
