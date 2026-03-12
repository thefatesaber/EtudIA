/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as agenda from "../agenda.js";
import type * as challenges from "../challenges.js";
import type * as courses from "../courses.js";
import type * as learn from "../learn.js";
import type * as lessons from "../lessons.js";
import type * as seed from "../seed.js";
import type * as units from "../units.js";
import type * as userActions from "../userActions.js";
import type * as userProgress from "../userProgress.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  agenda: typeof agenda;
  challenges: typeof challenges;
  courses: typeof courses;
  learn: typeof learn;
  lessons: typeof lessons;
  seed: typeof seed;
  units: typeof units;
  userActions: typeof userActions;
  userProgress: typeof userProgress;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
