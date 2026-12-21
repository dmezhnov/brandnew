import type { SgNode } from '@ast-grep/napi';
import { parseSource } from '../blank-lines/parse-source.ts';
import type { Finding } from '../one-item/finding.ts';
import { getFunctionFindings } from './get-function-findings.ts';
import { getModuleFindings } from './get-module-findings.ts';

/** The doc comments a Rust file lacks. */
export function getFindings(path: string, text: string): Finding[] {
    const root: SgNode = parseSource(text);

    return [...getModuleFindings(path, root), ...getFunctionFindings(root)];
}
