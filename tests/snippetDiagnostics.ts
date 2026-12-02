import ts from 'typescript'

// Compile the exact code shown in the browser without resolving imports from the repository.
export function snippetDiagnostics(sources: Map<string, string>) {
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    strict: true,
    noEmit: true,
    noResolve: true,
    types: [],
    skipLibCheck: true,
  }
  const host = ts.createCompilerHost(options)
  const getSourceFile = host.getSourceFile.bind(host)
  host.getSourceFile = (name, ...args) => {
    const source = sources.get(name)
    return source === undefined
      ? getSourceFile(name, ...args)
      : ts.createSourceFile(name, source, options.target!, true)
  }
  const program = ts.createProgram([...sources.keys()], options, host)
  return ts.getPreEmitDiagnostics(program).map((d) => {
    const message = ts.flattenDiagnosticMessageText(d.messageText, '\n')
    return (d.file?.fileName ?? 'TypeScript') + ' — ' + message
  })
}
