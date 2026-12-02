// Inline the same helper modules the trace calls, so the copied snippet runs as one ES module.
export function standaloneSource(...modules: string[]) {
  return modules
    .map((source) =>
      source
        .replace(/^import(?: type)?\s+\{[^}]*\}\s+from ['"]\.\.?\/[^'"]+['"];?\s*$/gm, '')
        .trim(),
    )
    .join('\n\n')
}
