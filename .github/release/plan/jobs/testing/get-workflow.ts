/** A workflow with both generated parts, filled with these lines. */
export function getWorkflow(jobs: string, needs: string): string {
    return `jobs:\n    # targets: begin\n${jobs}    # targets: end\n    release:\n        needs:\n            - test\n            # needs: begin\n${needs}            # needs: end\n`;
}
