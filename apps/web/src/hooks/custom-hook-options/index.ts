import { adminHookOptions } from "./admin/admin-hook-options";
import type { HookOptionsFactories } from "./types";
import { userHookOptions } from "./user/user-hook-options";

/**
 * Every custom hook option of the app, one file per domain. To customize a generated hook,
 * add it to the file of its domain (`defineHookOptions`) and register that file here:
 *
 *   export const customHookOptions: HookOptionsFactories = { ...adminHookOptions, ...userHookOptions };
 */
export const customHookOptions: HookOptionsFactories = { ...adminHookOptions, ...userHookOptions };
