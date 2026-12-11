/**
 * The single source of truth for this rule's report messages. The rule's `meta`
 * consumes this object, and `ClassFileMessageId` types every `context.report`
 * call across the individual validation modules.
 */
export const messages = {
  noTopLevelFunction:
    'A file that exports a class must not define functions outside the class; move this into the class as a private method.',
  noTopLevelVariable:
    'A file that exports a class must not declare variables outside the class; use a private static or instance field instead. The only exception is a singleton binding such as `const fooService = new FooService();`.',
  noTopLevelType:
    'A file that exports a class must not declare types outside the class. Consider, in order: using an existing type or a utility type, adding this type to an appropriate existing types location, or creating a new `types.ts` file.',
};

/**
 * Union of every message id this rule can report.
 */
export type ClassFileMessageId = keyof typeof messages;
