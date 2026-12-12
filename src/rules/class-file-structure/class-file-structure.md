# `class-file-structure`

A file that exports a class holds that class and nothing else at the top level:
no functions, variables, or types declared beside it.

## Which files are checked

A file is in scope when it declares a class at the top level and exports it, in
any of these forms:

- `export class Foo {}` or `export default class Foo {}`
- `class Foo {}` followed by `export { Foo };` or `export default Foo;`
- An instance of the class: `export default new Foo();`, or
  `const foo = new Foo();` followed by `export default foo;`

Files that declare no class, or whose classes are only used internally, are
ignored. Declaration files (`*.d.ts`) are ignored.

## What it enforces

1. **No functions outside the class**: neither `function` declarations nor
   exported ones. Move them into the class as private methods.
2. **No variables outside the class**: top-level `const`/`let`/`var`, including
   `export const`. Make them private static or instance fields. The only
   exception is a bare singleton binding of one of the file's classes, such as
   `const fooService = new FooService();`.
3. **No types outside the class**: type aliases, interfaces, and enums, bare or
   exported. Consider, in order: using an existing type or a utility type,
   adding the type to an appropriate existing types location, or, when only this
   file uses it, moving it into a sibling `<file name>.types.ts` file (for
   example `Foo.service.ts` gets `Foo.service.types.ts`). A type moved there
   gets a name specific enough to be unique across the project, such as
   `FooServiceOptions` rather than `Options`, since it is still importable from
   anywhere. A class in a types file is held to the same check, so classes
   belong outside types files.

Imports, re-exports (`export type { FooBar } from './Foo.types';`), and other
statements are left alone.

## Autofix

None. Each fix moves code into the class or into another file and updates its
references.

## Rule details

Examples of **incorrect** code:

```ts
type FooOptions = { retries: number };

const MAX_RETRIES = 3;

const clamp = (value: number): number => Math.min(value, MAX_RETRIES);

export class Foo {
  constructor(options: FooOptions) {}
}
```

Examples of **correct** code:

```ts
import type { FooOptions } from './Foo.types';

export class Foo {
  static readonly #MAX_RETRIES = 3;

  constructor(options: FooOptions) {}

  #clamp(value: number): number {
    return Math.min(value, Foo.#MAX_RETRIES);
  }
}
```

```ts
class FooService {}
const fooService = new FooService();
export default fooService;
```

## How it is implemented

The rule is a thin orchestrator. It resolves the file into a shared model
(`classFileModel.ts`), returning nothing when no class is exported, then runs a
list of independent validations from `validations/`:

- `validateNoTopLevelFunctions.ts`
- `validateNoTopLevelVariables.ts`
- `validateNoTopLevelTypes.ts`

Add a new restriction by writing another `validations/validate<Concern>.ts`
module and listing it in `class-file-structure.ts`.

## When not to use it

Disable it for a file that deliberately pairs a class with free functions, such
as a module whose public API is a set of functions plus one small class. Prefer
splitting such a file so the class lives on its own though.
