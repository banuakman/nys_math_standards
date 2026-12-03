// Types for build-tokens.mjs, so TypeScript scripts and tests can import it.
export declare function tokenPaths(tree: Record<string, unknown>, prefix?: string[]): string[];
export declare function buildTokens(opts?: {
  tokensDir?: string;
  outDir?: string;
  write?: boolean;
}): Promise<{ css: string; ts: string; json: string; semantic: Array<Record<string, unknown>>; themes: string[] }>;
