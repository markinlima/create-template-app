# Usage of `@shared/utils`

## Install

Declare the workspace in the consumer's `package.json`. Use it as a dependency for runtime code, and as a dev dependency
when it is only used by tests:

```json
"dependencies": {
  "@shared/utils": "workspace:*"
}
```

## Import paths

| Import path          | What it contains                                                                                                                                                                                                                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@shared/utils`      | `createBatches`, `dedupe`, `truncate`, `maybe`, `random`, `resize`, `extractMentionIds`, `parseMentions`, `replaceMentions`, `clearMention`, `removeMentions`, `countMentions`, `encodeUrlParams`, `stringToBoolean`, `stringsToBoolean`, `trimStrings`, `emptyStringsToUndefined`, `booleanEnum`, and the `GLOBAL_MENTION_REGEX` constant. |
| `@shared/utils/ts`   | `DeepPartial`, `Flatten`, `FlattenKeys`, `GetProperty`, `Primitive`, `OptionalFields`, `RequiredFields`.                                                                                                                                                                                                                                    |
| `@shared/utils/test` | `createTestScript`, `waitFor`, `stubGlobal`, `unstubAllGlobals`.                                                                                                                                                                                                                                                                            |

## Arrays

```ts
import { createBatches, dedupe } from "@shared/utils";

dedupe([1, 1, 2]); // [1, 2]
createBatches([1, 2, 3, 4, 5], { size: 2 }); // [[1, 2], [3, 4], [5]]
```

`createBatches` throws when `size` is not greater than 0.

## Strings

```ts
import { truncate } from "@shared/utils";

truncate("Olá, mundo", { length: 6 }); // "Olá..."
truncate("Olá", { length: 10 }); // "Olá" (unchanged)
```

`truncate` counts the ellipsis inside `length`. The default ellipsis is `...`.

## Random values (tests and factories only)

```ts
import { maybe, random } from "@shared/utils";

random(["a", "b"]); // one of them; throws on an empty array
maybe("value"); // "value" or null, at random
```

Both are non-deterministic. Use them in factories and tests, not in product code.

## Image size

```ts
import { resize } from "@shared/utils";

resize({ from: { width: 1000, height: 500 }, to: { width: 500 } }); // { width: 500, height: 250 }
resize({ from: { width: 1000, height: 500 }, to: { maxWidth: 800, maxHeight: 800 } }); // { width: 800, height: 400 }
```

`to` takes either exact sizes (a missing side is computed from the ratio) or maximum sizes (the ratio is kept).
Without `to`, the size stays the same.

## Mentions

A mention is `<@uuid>`:

```ts
import { extractMentionIds, parseMentions, replaceMentions } from "@shared/utils";

extractMentionIds("oi <@3f2b8c1e-4a5d-4e6f-8a9b-0c1d2e3f4a5b>"); // ["3f2b8c1e-..."]

parseMentions("oi <@3f2b8c1e-4a5d-4e6f-8a9b-0c1d2e3f4a5b>!");
// [{ isMention: false, content: "oi " }, { isMention: true, content: "3f2b8c1e-..." }, { isMention: false, content: "!" }]

replaceMentions(text, { replacer: (id) => names.get(id), fallback: "Desconhecido" });
```

`replaceMentions` uses `fallback` (default `"Desconhecido"`) when the replacer returns `null` or `undefined`.
`clearMention` keeps only the ids, `removeMentions` deletes them, and `countMentions` counts them.

## Zod helpers

```ts
import { stringToBoolean, trimStrings } from "@shared/utils";
import z from "zod";

const flag = stringToBoolean(); // "true" / "false" (any case) to boolean
const strictFlag = stringToBoolean({ asEnum: true }); // only "true" or "false"

const clean = trimStrings({ name: "  Ana  " }); // { name: "Ana" }
```

`emptyStringsToUndefined` and `stringsToBoolean` work on whole objects; the environment formatter of `@shared/env` combines them.

## API URLs

`encodeUrlParams` takes the source of a generated API client and wraps each plain `${param}` inside a `url` template
with `encodeURIComponent`. It is used by a script of the web app, not by product code.

## Type helpers

```ts
import type { OptionalFields, RequiredFields } from "@shared/utils/ts";

type Draft = OptionalFields<User, "id">;
type Login = RequiredFields<User, "email" | "password">;
```

`DeepPartial<T>` makes every nested property optional. `Flatten<T>` gives the dotted paths of an object type.

## Test helpers

```ts
import { stubGlobal, unstubAllGlobals } from "@shared/utils/test";

stubGlobal("localStorage", fakeStorage);
// ... after the test:
unstubAllGlobals();
```

`waitFor` polls a condition:

```ts
import { waitFor } from "@shared/utils/test";

await waitFor(() => expect(list.length).toBe(3), { interval: 50, timeout: 1000 });
```

`createTestScript` builds the runner of a workspace's `scripts/unit.ts`:

```ts
import { createTestScript } from "@shared/utils/test";

const { execute } = createTestScript({ type: "unit" });

execute();
```
