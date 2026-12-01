# Usage of `@shared/config`

## Declare the package

Add it as a `workspace:*` devDependency of the workspace that extends it. The workspace also declares `typescript` itself:

```json
"devDependencies": {
  "@shared/config": "workspace:*"
}
```

## Exports

| Import path                   | What it provides                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| `@shared/config/typescript/*` | Any file in the `typescript` folder. Today: `@shared/config/typescript/base.json`. |

## Extend the base preset

```json
{
  "extends": "@shared/config/typescript/base.json",
  "compilerOptions": {
    "types": ["@types/bun"]
  }
}
```

The `extends` value is resolved through the package exports, so the path is the same in every workspace.

## Options of the base preset

The base preset sets these options. Open the file for the exact values.

| Option                                             | Effect                                                 |
| -------------------------------------------------- | ------------------------------------------------------ |
| `strict`, `strictNullChecks`                       | Strict type checking                                   |
| `noUncheckedIndexedAccess`                         | Index access returns `T \| undefined`                  |
| `noImplicitOverride`, `noFallthroughCasesInSwitch` | Explicit `override`; no implicit `switch` fall-through |
| `verbatimModuleSyntax`                             | Imports and exports keep their `type` markers          |
| `moduleResolution: "bundler"`                      | Bundler-style module resolution                        |
| `allowImportingTsExtensions`, `noEmit`             | Import `.ts` paths; no emitted output                  |
| `skipLibCheck`, `forceConsistentCasingInFileNames` | Skip library type-checks; consistent file casing       |
| `noUnusedLocals`, `noUnusedParameters`             | Set to `false`: unused values are not errors           |
| `noPropertyAccessFromIndexSignature`               | Set to `false`                                         |
