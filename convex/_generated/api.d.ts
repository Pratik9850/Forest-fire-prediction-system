/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as analytics from "../analytics.js";
import type * as auth from "../auth.js";
import type * as deployment from "../deployment.js";
import type * as fireRisk from "../fireRisk.js";
import type * as http from "../http.js";
import type * as machineLearning from "../machineLearning.js";
import type * as notifications from "../notifications.js";
import type * as router from "../router.js";
import type * as satelliteData from "../satelliteData.js";
import type * as simulation from "../simulation.js";
import type * as weatherAPI from "../weatherAPI.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  analytics: typeof analytics;
  auth: typeof auth;
  deployment: typeof deployment;
  fireRisk: typeof fireRisk;
  http: typeof http;
  machineLearning: typeof machineLearning;
  notifications: typeof notifications;
  router: typeof router;
  satelliteData: typeof satelliteData;
  simulation: typeof simulation;
  weatherAPI: typeof weatherAPI;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
