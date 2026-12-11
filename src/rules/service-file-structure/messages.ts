/**
 * The single source of truth for this rule's report messages. The rule's `meta`
 * consumes this object, and `ServiceMessageId` types every `context.report`
 * call across the individual validation modules.
 */
export const messages = {
  fileNaming:
    'A service file must be named `<Name>.service.ts` or `<Name>.service.svelte.ts`, where `<Name>` starts with a capital letter.',
  classRequired: 'A service file must define exactly one class; none was found.',
  singleClassOnly: 'A service file must define exactly one class.',
  classMustBeNamed: 'A service class must have a name.',
  instanceName:
    'The service singleton must be named `{{expected}}` (camelCase of `{{className}}`), not `{{actual}}`.',
  trailingInstanceExport:
    'Export the singleton via `const {{instance}} = new {{className}}();` then `export default {{instance}};`, not `export default new {{className}}();`.',
};

/**
 * Union of every message id this rule can report.
 */
export type ServiceMessageId = keyof typeof messages;
