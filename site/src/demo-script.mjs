/** Runs a demo's script in a block of its own: several demos on one page may declare the same names. */
export const scopedScript = (script) => `{\n${script}\n}`
