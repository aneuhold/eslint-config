/**
 * Joins lines of source code into a single newline-separated string, so a
 * multi-line test case reads one line per argument.
 *
 * @param lines The lines of source code, in order
 */
export const joinLines = (...lines: string[]): string => lines.join('\n');
