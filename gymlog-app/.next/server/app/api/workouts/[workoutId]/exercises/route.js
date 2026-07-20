"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
(() => {
var exports = {};
exports.id = "app/api/workouts/[workoutId]/exercises/route";
exports.ids = ["app/api/workouts/[workoutId]/exercises/route"];
exports.modules = {

/***/ "@prisma/client":
/*!*********************************!*\
  !*** external "@prisma/client" ***!
  \*********************************/
/***/ ((module) => {

module.exports = require("@prisma/client");

/***/ }),

/***/ "../../client/components/action-async-storage.external":
/*!*******************************************************************************!*\
  !*** external "next/dist/client/components/action-async-storage.external.js" ***!
  \*******************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/client/components/action-async-storage.external.js");

/***/ }),

/***/ "../../client/components/request-async-storage.external":
/*!********************************************************************************!*\
  !*** external "next/dist/client/components/request-async-storage.external.js" ***!
  \********************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/client/components/request-async-storage.external.js");

/***/ }),

/***/ "../../client/components/static-generation-async-storage.external":
/*!******************************************************************************************!*\
  !*** external "next/dist/client/components/static-generation-async-storage.external.js" ***!
  \******************************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/client/components/static-generation-async-storage.external.js");

/***/ }),

/***/ "next/dist/compiled/next-server/app-page.runtime.dev.js":
/*!*************************************************************************!*\
  !*** external "next/dist/compiled/next-server/app-page.runtime.dev.js" ***!
  \*************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/compiled/next-server/app-page.runtime.dev.js");

/***/ }),

/***/ "next/dist/compiled/next-server/app-route.runtime.dev.js":
/*!**************************************************************************!*\
  !*** external "next/dist/compiled/next-server/app-route.runtime.dev.js" ***!
  \**************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/compiled/next-server/app-route.runtime.dev.js");

/***/ }),

/***/ "assert":
/*!*************************!*\
  !*** external "assert" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("assert");

/***/ }),

/***/ "buffer":
/*!*************************!*\
  !*** external "buffer" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("buffer");

/***/ }),

/***/ "crypto":
/*!*************************!*\
  !*** external "crypto" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("crypto");

/***/ }),

/***/ "events":
/*!*************************!*\
  !*** external "events" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("events");

/***/ }),

/***/ "http":
/*!***********************!*\
  !*** external "http" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("http");

/***/ }),

/***/ "https":
/*!************************!*\
  !*** external "https" ***!
  \************************/
/***/ ((module) => {

module.exports = require("https");

/***/ }),

/***/ "querystring":
/*!******************************!*\
  !*** external "querystring" ***!
  \******************************/
/***/ ((module) => {

module.exports = require("querystring");

/***/ }),

/***/ "url":
/*!**********************!*\
  !*** external "url" ***!
  \**********************/
/***/ ((module) => {

module.exports = require("url");

/***/ }),

/***/ "util":
/*!***********************!*\
  !*** external "util" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("util");

/***/ }),

/***/ "zlib":
/*!***********************!*\
  !*** external "zlib" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("zlib");

/***/ }),

/***/ "(rsc)/./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute&page=%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute.ts&appDir=C%3A%5CUsers%5CYoga%5Cgymlog_company%5Cgymlog-app%5Csrc%5Capp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=C%3A%5CUsers%5CYoga%5Cgymlog_company%5Cgymlog-app&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D!":
/*!******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute&page=%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute.ts&appDir=C%3A%5CUsers%5CYoga%5Cgymlog_company%5Cgymlog-app%5Csrc%5Capp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=C%3A%5CUsers%5CYoga%5Cgymlog_company%5Cgymlog-app&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D! ***!
  \******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   originalPathname: () => (/* binding */ originalPathname),\n/* harmony export */   patchFetch: () => (/* binding */ patchFetch),\n/* harmony export */   requestAsyncStorage: () => (/* binding */ requestAsyncStorage),\n/* harmony export */   routeModule: () => (/* binding */ routeModule),\n/* harmony export */   serverHooks: () => (/* binding */ serverHooks),\n/* harmony export */   staticGenerationAsyncStorage: () => (/* binding */ staticGenerationAsyncStorage)\n/* harmony export */ });\n/* harmony import */ var next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! next/dist/server/future/route-modules/app-route/module.compiled */ \"(rsc)/./node_modules/next/dist/server/future/route-modules/app-route/module.compiled.js\");\n/* harmony import */ var next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0__);\n/* harmony import */ var next_dist_server_future_route_kind__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! next/dist/server/future/route-kind */ \"(rsc)/./node_modules/next/dist/server/future/route-kind.js\");\n/* harmony import */ var next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! next/dist/server/lib/patch-fetch */ \"(rsc)/./node_modules/next/dist/server/lib/patch-fetch.js\");\n/* harmony import */ var next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2__);\n/* harmony import */ var C_Users_Yoga_gymlog_company_gymlog_app_src_app_api_workouts_workoutId_exercises_route_ts__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./src/app/api/workouts/[workoutId]/exercises/route.ts */ \"(rsc)/./src/app/api/workouts/[workoutId]/exercises/route.ts\");\n\n\n\n\n// We inject the nextConfigOutput here so that we can use them in the route\n// module.\nconst nextConfigOutput = \"\"\nconst routeModule = new next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0__.AppRouteRouteModule({\n    definition: {\n        kind: next_dist_server_future_route_kind__WEBPACK_IMPORTED_MODULE_1__.RouteKind.APP_ROUTE,\n        page: \"/api/workouts/[workoutId]/exercises/route\",\n        pathname: \"/api/workouts/[workoutId]/exercises\",\n        filename: \"route\",\n        bundlePath: \"app/api/workouts/[workoutId]/exercises/route\"\n    },\n    resolvedPagePath: \"C:\\\\Users\\\\Yoga\\\\gymlog_company\\\\gymlog-app\\\\src\\\\app\\\\api\\\\workouts\\\\[workoutId]\\\\exercises\\\\route.ts\",\n    nextConfigOutput,\n    userland: C_Users_Yoga_gymlog_company_gymlog_app_src_app_api_workouts_workoutId_exercises_route_ts__WEBPACK_IMPORTED_MODULE_3__\n});\n// Pull out the exports that we need to expose from the module. This should\n// be eliminated when we've moved the other routes to the new format. These\n// are used to hook into the route.\nconst { requestAsyncStorage, staticGenerationAsyncStorage, serverHooks } = routeModule;\nconst originalPathname = \"/api/workouts/[workoutId]/exercises/route\";\nfunction patchFetch() {\n    return (0,next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2__.patchFetch)({\n        serverHooks,\n        staticGenerationAsyncStorage\n    });\n}\n\n\n//# sourceMappingURL=app-route.js.map//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9ub2RlX21vZHVsZXMvbmV4dC9kaXN0L2J1aWxkL3dlYnBhY2svbG9hZGVycy9uZXh0LWFwcC1sb2FkZXIuanM/bmFtZT1hcHAlMkZhcGklMkZ3b3Jrb3V0cyUyRiU1QndvcmtvdXRJZCU1RCUyRmV4ZXJjaXNlcyUyRnJvdXRlJnBhZ2U9JTJGYXBpJTJGd29ya291dHMlMkYlNUJ3b3Jrb3V0SWQlNUQlMkZleGVyY2lzZXMlMkZyb3V0ZSZhcHBQYXRocz0mcGFnZVBhdGg9cHJpdmF0ZS1uZXh0LWFwcC1kaXIlMkZhcGklMkZ3b3Jrb3V0cyUyRiU1QndvcmtvdXRJZCU1RCUyRmV4ZXJjaXNlcyUyRnJvdXRlLnRzJmFwcERpcj1DJTNBJTVDVXNlcnMlNUNZb2dhJTVDZ3ltbG9nX2NvbXBhbnklNUNneW1sb2ctYXBwJTVDc3JjJTVDYXBwJnBhZ2VFeHRlbnNpb25zPXRzeCZwYWdlRXh0ZW5zaW9ucz10cyZwYWdlRXh0ZW5zaW9ucz1qc3gmcGFnZUV4dGVuc2lvbnM9anMmcm9vdERpcj1DJTNBJTVDVXNlcnMlNUNZb2dhJTVDZ3ltbG9nX2NvbXBhbnklNUNneW1sb2ctYXBwJmlzRGV2PXRydWUmdHNjb25maWdQYXRoPXRzY29uZmlnLmpzb24mYmFzZVBhdGg9JmFzc2V0UHJlZml4PSZuZXh0Q29uZmlnT3V0cHV0PSZwcmVmZXJyZWRSZWdpb249Jm1pZGRsZXdhcmVDb25maWc9ZTMwJTNEISIsIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7QUFBc0c7QUFDdkM7QUFDYztBQUNzRDtBQUNuSTtBQUNBO0FBQ0E7QUFDQSx3QkFBd0IsZ0hBQW1CO0FBQzNDO0FBQ0EsY0FBYyx5RUFBUztBQUN2QjtBQUNBO0FBQ0E7QUFDQTtBQUNBLEtBQUs7QUFDTDtBQUNBO0FBQ0EsWUFBWTtBQUNaLENBQUM7QUFDRDtBQUNBO0FBQ0E7QUFDQSxRQUFRLGlFQUFpRTtBQUN6RTtBQUNBO0FBQ0EsV0FBVyw0RUFBVztBQUN0QjtBQUNBO0FBQ0EsS0FBSztBQUNMO0FBQ3VIOztBQUV2SCIsInNvdXJjZXMiOlsid2VicGFjazovL2d5bWxvZy1hcHAvPzFjOGUiXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgQXBwUm91dGVSb3V0ZU1vZHVsZSB9IGZyb20gXCJuZXh0L2Rpc3Qvc2VydmVyL2Z1dHVyZS9yb3V0ZS1tb2R1bGVzL2FwcC1yb3V0ZS9tb2R1bGUuY29tcGlsZWRcIjtcbmltcG9ydCB7IFJvdXRlS2luZCB9IGZyb20gXCJuZXh0L2Rpc3Qvc2VydmVyL2Z1dHVyZS9yb3V0ZS1raW5kXCI7XG5pbXBvcnQgeyBwYXRjaEZldGNoIGFzIF9wYXRjaEZldGNoIH0gZnJvbSBcIm5leHQvZGlzdC9zZXJ2ZXIvbGliL3BhdGNoLWZldGNoXCI7XG5pbXBvcnQgKiBhcyB1c2VybGFuZCBmcm9tIFwiQzpcXFxcVXNlcnNcXFxcWW9nYVxcXFxneW1sb2dfY29tcGFueVxcXFxneW1sb2ctYXBwXFxcXHNyY1xcXFxhcHBcXFxcYXBpXFxcXHdvcmtvdXRzXFxcXFt3b3Jrb3V0SWRdXFxcXGV4ZXJjaXNlc1xcXFxyb3V0ZS50c1wiO1xuLy8gV2UgaW5qZWN0IHRoZSBuZXh0Q29uZmlnT3V0cHV0IGhlcmUgc28gdGhhdCB3ZSBjYW4gdXNlIHRoZW0gaW4gdGhlIHJvdXRlXG4vLyBtb2R1bGUuXG5jb25zdCBuZXh0Q29uZmlnT3V0cHV0ID0gXCJcIlxuY29uc3Qgcm91dGVNb2R1bGUgPSBuZXcgQXBwUm91dGVSb3V0ZU1vZHVsZSh7XG4gICAgZGVmaW5pdGlvbjoge1xuICAgICAgICBraW5kOiBSb3V0ZUtpbmQuQVBQX1JPVVRFLFxuICAgICAgICBwYWdlOiBcIi9hcGkvd29ya291dHMvW3dvcmtvdXRJZF0vZXhlcmNpc2VzL3JvdXRlXCIsXG4gICAgICAgIHBhdGhuYW1lOiBcIi9hcGkvd29ya291dHMvW3dvcmtvdXRJZF0vZXhlcmNpc2VzXCIsXG4gICAgICAgIGZpbGVuYW1lOiBcInJvdXRlXCIsXG4gICAgICAgIGJ1bmRsZVBhdGg6IFwiYXBwL2FwaS93b3Jrb3V0cy9bd29ya291dElkXS9leGVyY2lzZXMvcm91dGVcIlxuICAgIH0sXG4gICAgcmVzb2x2ZWRQYWdlUGF0aDogXCJDOlxcXFxVc2Vyc1xcXFxZb2dhXFxcXGd5bWxvZ19jb21wYW55XFxcXGd5bWxvZy1hcHBcXFxcc3JjXFxcXGFwcFxcXFxhcGlcXFxcd29ya291dHNcXFxcW3dvcmtvdXRJZF1cXFxcZXhlcmNpc2VzXFxcXHJvdXRlLnRzXCIsXG4gICAgbmV4dENvbmZpZ091dHB1dCxcbiAgICB1c2VybGFuZFxufSk7XG4vLyBQdWxsIG91dCB0aGUgZXhwb3J0cyB0aGF0IHdlIG5lZWQgdG8gZXhwb3NlIGZyb20gdGhlIG1vZHVsZS4gVGhpcyBzaG91bGRcbi8vIGJlIGVsaW1pbmF0ZWQgd2hlbiB3ZSd2ZSBtb3ZlZCB0aGUgb3RoZXIgcm91dGVzIHRvIHRoZSBuZXcgZm9ybWF0LiBUaGVzZVxuLy8gYXJlIHVzZWQgdG8gaG9vayBpbnRvIHRoZSByb3V0ZS5cbmNvbnN0IHsgcmVxdWVzdEFzeW5jU3RvcmFnZSwgc3RhdGljR2VuZXJhdGlvbkFzeW5jU3RvcmFnZSwgc2VydmVySG9va3MgfSA9IHJvdXRlTW9kdWxlO1xuY29uc3Qgb3JpZ2luYWxQYXRobmFtZSA9IFwiL2FwaS93b3Jrb3V0cy9bd29ya291dElkXS9leGVyY2lzZXMvcm91dGVcIjtcbmZ1bmN0aW9uIHBhdGNoRmV0Y2goKSB7XG4gICAgcmV0dXJuIF9wYXRjaEZldGNoKHtcbiAgICAgICAgc2VydmVySG9va3MsXG4gICAgICAgIHN0YXRpY0dlbmVyYXRpb25Bc3luY1N0b3JhZ2VcbiAgICB9KTtcbn1cbmV4cG9ydCB7IHJvdXRlTW9kdWxlLCByZXF1ZXN0QXN5bmNTdG9yYWdlLCBzdGF0aWNHZW5lcmF0aW9uQXN5bmNTdG9yYWdlLCBzZXJ2ZXJIb29rcywgb3JpZ2luYWxQYXRobmFtZSwgcGF0Y2hGZXRjaCwgIH07XG5cbi8vIyBzb3VyY2VNYXBwaW5nVVJMPWFwcC1yb3V0ZS5qcy5tYXAiXSwibmFtZXMiOltdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(rsc)/./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute&page=%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute.ts&appDir=C%3A%5CUsers%5CYoga%5Cgymlog_company%5Cgymlog-app%5Csrc%5Capp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=C%3A%5CUsers%5CYoga%5Cgymlog_company%5Cgymlog-app&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D!\n");

/***/ }),

/***/ "(rsc)/./src/app/api/workouts/[workoutId]/exercises/route.ts":
/*!*************************************************************!*\
  !*** ./src/app/api/workouts/[workoutId]/exercises/route.ts ***!
  \*************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   POST: () => (/* binding */ POST)\n/* harmony export */ });\n/* harmony import */ var next_server__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! next/server */ \"(rsc)/./node_modules/next/dist/api/server.js\");\n/* harmony import */ var next_auth__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! next-auth */ \"(rsc)/./node_modules/next-auth/index.js\");\n/* harmony import */ var next_auth__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(next_auth__WEBPACK_IMPORTED_MODULE_1__);\n/* harmony import */ var _lib_auth__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @/lib/auth */ \"(rsc)/./src/lib/auth.ts\");\n/* harmony import */ var _lib_db__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @/lib/db */ \"(rsc)/./src/lib/db.ts\");\n/**\r\n * POST /api/workouts/:workoutId/exercises — Add an exercise to an active workout (Task 2.2).\r\n */ \n\n\n\nasync function POST(request, { params }) {\n    const session = await (0,next_auth__WEBPACK_IMPORTED_MODULE_1__.getServerSession)(_lib_auth__WEBPACK_IMPORTED_MODULE_2__.authOptions);\n    if (!session?.user) {\n        return next_server__WEBPACK_IMPORTED_MODULE_0__.NextResponse.json({\n            error: \"Unauthorized\"\n        }, {\n            status: 401\n        });\n    }\n    const userId = session.user.id;\n    const workout = await _lib_db__WEBPACK_IMPORTED_MODULE_3__.prisma.workout.findFirst({\n        where: {\n            id: params.workoutId,\n            userId\n        }\n    });\n    if (!workout) {\n        return next_server__WEBPACK_IMPORTED_MODULE_0__.NextResponse.json({\n            error: \"Workout not found.\"\n        }, {\n            status: 404\n        });\n    }\n    if (workout.status !== \"in_progress\") {\n        return next_server__WEBPACK_IMPORTED_MODULE_0__.NextResponse.json({\n            error: \"Cannot add exercises to a completed workout.\"\n        }, {\n            status: 400\n        });\n    }\n    const body = await request.json().catch(()=>({}));\n    const { exerciseId } = body;\n    if (!exerciseId) {\n        return next_server__WEBPACK_IMPORTED_MODULE_0__.NextResponse.json({\n            error: \"exerciseId is required.\"\n        }, {\n            status: 400\n        });\n    }\n    const exercise = await _lib_db__WEBPACK_IMPORTED_MODULE_3__.prisma.exerciseCatalog.findUnique({\n        where: {\n            id: exerciseId\n        }\n    });\n    if (!exercise) {\n        return next_server__WEBPACK_IMPORTED_MODULE_0__.NextResponse.json({\n            error: \"Exercise not found in catalog.\"\n        }, {\n            status: 404\n        });\n    }\n    const currentCount = await _lib_db__WEBPACK_IMPORTED_MODULE_3__.prisma.workoutExercise.count({\n        where: {\n            workoutId: workout.id\n        }\n    });\n    const workoutExercise = await _lib_db__WEBPACK_IMPORTED_MODULE_3__.prisma.workoutExercise.create({\n        data: {\n            workoutId: workout.id,\n            exerciseId: exercise.id,\n            order: currentCount\n        },\n        include: {\n            exercise: true,\n            sets: true\n        }\n    });\n    return next_server__WEBPACK_IMPORTED_MODULE_0__.NextResponse.json({\n        id: workoutExercise.id,\n        workoutId: workoutExercise.workoutId,\n        exerciseId: workoutExercise.exerciseId,\n        order: workoutExercise.order,\n        exercise: {\n            ...workoutExercise.exercise,\n            createdAt: workoutExercise.exercise.createdAt.toISOString(),\n            updatedAt: workoutExercise.exercise.updatedAt.toISOString()\n        },\n        sets: []\n    }, {\n        status: 201\n    });\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9zcmMvYXBwL2FwaS93b3Jrb3V0cy9bd29ya291dElkXS9leGVyY2lzZXMvcm91dGUudHMiLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7O0NBRUMsR0FDdUQ7QUFDWDtBQUNKO0FBQ1A7QUFFM0IsZUFBZUksS0FBS0MsT0FBb0IsRUFBRSxFQUFFQyxNQUFNLEVBQXFDO0lBQzVGLE1BQU1DLFVBQVUsTUFBTU4sMkRBQWdCQSxDQUFDQyxrREFBV0E7SUFDbEQsSUFBSSxDQUFDSyxTQUFTQyxNQUFNO1FBQ2xCLE9BQU9SLHFEQUFZQSxDQUFDUyxJQUFJLENBQUM7WUFBRUMsT0FBTztRQUFlLEdBQUc7WUFBRUMsUUFBUTtRQUFJO0lBQ3BFO0lBRUEsTUFBTUMsU0FBUyxRQUFTSixJQUFJLENBQW9CSyxFQUFFO0lBRWxELE1BQU1DLFVBQVUsTUFBTVgsMkNBQU1BLENBQUNXLE9BQU8sQ0FBQ0MsU0FBUyxDQUFDO1FBQzdDQyxPQUFPO1lBQUVILElBQUlQLE9BQU9XLFNBQVM7WUFBRUw7UUFBTztJQUN4QztJQUVBLElBQUksQ0FBQ0UsU0FBUztRQUNaLE9BQU9kLHFEQUFZQSxDQUFDUyxJQUFJLENBQUM7WUFBRUMsT0FBTztRQUFxQixHQUFHO1lBQUVDLFFBQVE7UUFBSTtJQUMxRTtJQUVBLElBQUlHLFFBQVFILE1BQU0sS0FBSyxlQUFlO1FBQ3BDLE9BQU9YLHFEQUFZQSxDQUFDUyxJQUFJLENBQUM7WUFBRUMsT0FBTztRQUErQyxHQUFHO1lBQUVDLFFBQVE7UUFBSTtJQUNwRztJQUVBLE1BQU1PLE9BQU8sTUFBTWIsUUFBUUksSUFBSSxHQUFHVSxLQUFLLENBQUMsSUFBTyxFQUFDO0lBQ2hELE1BQU0sRUFBRUMsVUFBVSxFQUFFLEdBQUdGO0lBRXZCLElBQUksQ0FBQ0UsWUFBWTtRQUNmLE9BQU9wQixxREFBWUEsQ0FBQ1MsSUFBSSxDQUFDO1lBQUVDLE9BQU87UUFBMEIsR0FBRztZQUFFQyxRQUFRO1FBQUk7SUFDL0U7SUFFQSxNQUFNVSxXQUFXLE1BQU1sQiwyQ0FBTUEsQ0FBQ21CLGVBQWUsQ0FBQ0MsVUFBVSxDQUFDO1FBQUVQLE9BQU87WUFBRUgsSUFBSU87UUFBVztJQUFFO0lBQ3JGLElBQUksQ0FBQ0MsVUFBVTtRQUNiLE9BQU9yQixxREFBWUEsQ0FBQ1MsSUFBSSxDQUFDO1lBQUVDLE9BQU87UUFBaUMsR0FBRztZQUFFQyxRQUFRO1FBQUk7SUFDdEY7SUFFQSxNQUFNYSxlQUFlLE1BQU1yQiwyQ0FBTUEsQ0FBQ3NCLGVBQWUsQ0FBQ0MsS0FBSyxDQUFDO1FBQUVWLE9BQU87WUFBRUMsV0FBV0gsUUFBUUQsRUFBRTtRQUFDO0lBQUU7SUFFM0YsTUFBTVksa0JBQWtCLE1BQU10QiwyQ0FBTUEsQ0FBQ3NCLGVBQWUsQ0FBQ0UsTUFBTSxDQUFDO1FBQzFEQyxNQUFNO1lBQ0pYLFdBQVdILFFBQVFELEVBQUU7WUFDckJPLFlBQVlDLFNBQVNSLEVBQUU7WUFDdkJnQixPQUFPTDtRQUNUO1FBQ0FNLFNBQVM7WUFBRVQsVUFBVTtZQUFNVSxNQUFNO1FBQUs7SUFDeEM7SUFFQSxPQUFPL0IscURBQVlBLENBQUNTLElBQUksQ0FDdEI7UUFDRUksSUFBSVksZ0JBQWdCWixFQUFFO1FBQ3RCSSxXQUFXUSxnQkFBZ0JSLFNBQVM7UUFDcENHLFlBQVlLLGdCQUFnQkwsVUFBVTtRQUN0Q1MsT0FBT0osZ0JBQWdCSSxLQUFLO1FBQzVCUixVQUFVO1lBQ1IsR0FBR0ksZ0JBQWdCSixRQUFRO1lBQzNCVyxXQUFXUCxnQkFBZ0JKLFFBQVEsQ0FBQ1csU0FBUyxDQUFDQyxXQUFXO1lBQ3pEQyxXQUFXVCxnQkFBZ0JKLFFBQVEsQ0FBQ2EsU0FBUyxDQUFDRCxXQUFXO1FBQzNEO1FBQ0FGLE1BQU0sRUFBRTtJQUNWLEdBQ0E7UUFBRXBCLFFBQVE7SUFBSTtBQUVsQiIsInNvdXJjZXMiOlsid2VicGFjazovL2d5bWxvZy1hcHAvLi9zcmMvYXBwL2FwaS93b3Jrb3V0cy9bd29ya291dElkXS9leGVyY2lzZXMvcm91dGUudHM/YmU5ZCJdLCJzb3VyY2VzQ29udGVudCI6WyIvKipcclxuICogUE9TVCAvYXBpL3dvcmtvdXRzLzp3b3Jrb3V0SWQvZXhlcmNpc2VzIOKAlCBBZGQgYW4gZXhlcmNpc2UgdG8gYW4gYWN0aXZlIHdvcmtvdXQgKFRhc2sgMi4yKS5cclxuICovXHJcbmltcG9ydCB7IE5leHRSZXF1ZXN0LCBOZXh0UmVzcG9uc2UgfSBmcm9tICduZXh0L3NlcnZlcic7XHJcbmltcG9ydCB7IGdldFNlcnZlclNlc3Npb24gfSBmcm9tICduZXh0LWF1dGgnO1xyXG5pbXBvcnQgeyBhdXRoT3B0aW9ucyB9IGZyb20gJ0AvbGliL2F1dGgnO1xyXG5pbXBvcnQgeyBwcmlzbWEgfSBmcm9tICdAL2xpYi9kYic7XHJcblxyXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gUE9TVChyZXF1ZXN0OiBOZXh0UmVxdWVzdCwgeyBwYXJhbXMgfTogeyBwYXJhbXM6IHsgd29ya291dElkOiBzdHJpbmcgfSB9KSB7XHJcbiAgY29uc3Qgc2Vzc2lvbiA9IGF3YWl0IGdldFNlcnZlclNlc3Npb24oYXV0aE9wdGlvbnMpO1xyXG4gIGlmICghc2Vzc2lvbj8udXNlcikge1xyXG4gICAgcmV0dXJuIE5leHRSZXNwb25zZS5qc29uKHsgZXJyb3I6ICdVbmF1dGhvcml6ZWQnIH0sIHsgc3RhdHVzOiA0MDEgfSk7XHJcbiAgfVxyXG5cclxuICBjb25zdCB1c2VySWQgPSAoc2Vzc2lvbi51c2VyIGFzIHsgaWQ6IHN0cmluZyB9KS5pZDtcclxuXHJcbiAgY29uc3Qgd29ya291dCA9IGF3YWl0IHByaXNtYS53b3Jrb3V0LmZpbmRGaXJzdCh7XHJcbiAgICB3aGVyZTogeyBpZDogcGFyYW1zLndvcmtvdXRJZCwgdXNlcklkIH1cclxuICB9KTtcclxuXHJcbiAgaWYgKCF3b3Jrb3V0KSB7XHJcbiAgICByZXR1cm4gTmV4dFJlc3BvbnNlLmpzb24oeyBlcnJvcjogJ1dvcmtvdXQgbm90IGZvdW5kLicgfSwgeyBzdGF0dXM6IDQwNCB9KTtcclxuICB9XHJcblxyXG4gIGlmICh3b3Jrb3V0LnN0YXR1cyAhPT0gJ2luX3Byb2dyZXNzJykge1xyXG4gICAgcmV0dXJuIE5leHRSZXNwb25zZS5qc29uKHsgZXJyb3I6ICdDYW5ub3QgYWRkIGV4ZXJjaXNlcyB0byBhIGNvbXBsZXRlZCB3b3Jrb3V0LicgfSwgeyBzdGF0dXM6IDQwMCB9KTtcclxuICB9XHJcblxyXG4gIGNvbnN0IGJvZHkgPSBhd2FpdCByZXF1ZXN0Lmpzb24oKS5jYXRjaCgoKSA9PiAoe30pKTtcclxuICBjb25zdCB7IGV4ZXJjaXNlSWQgfSA9IGJvZHkgYXMgeyBleGVyY2lzZUlkPzogc3RyaW5nIH07XHJcblxyXG4gIGlmICghZXhlcmNpc2VJZCkge1xyXG4gICAgcmV0dXJuIE5leHRSZXNwb25zZS5qc29uKHsgZXJyb3I6ICdleGVyY2lzZUlkIGlzIHJlcXVpcmVkLicgfSwgeyBzdGF0dXM6IDQwMCB9KTtcclxuICB9XHJcblxyXG4gIGNvbnN0IGV4ZXJjaXNlID0gYXdhaXQgcHJpc21hLmV4ZXJjaXNlQ2F0YWxvZy5maW5kVW5pcXVlKHsgd2hlcmU6IHsgaWQ6IGV4ZXJjaXNlSWQgfSB9KTtcclxuICBpZiAoIWV4ZXJjaXNlKSB7XHJcbiAgICByZXR1cm4gTmV4dFJlc3BvbnNlLmpzb24oeyBlcnJvcjogJ0V4ZXJjaXNlIG5vdCBmb3VuZCBpbiBjYXRhbG9nLicgfSwgeyBzdGF0dXM6IDQwNCB9KTtcclxuICB9XHJcblxyXG4gIGNvbnN0IGN1cnJlbnRDb3VudCA9IGF3YWl0IHByaXNtYS53b3Jrb3V0RXhlcmNpc2UuY291bnQoeyB3aGVyZTogeyB3b3Jrb3V0SWQ6IHdvcmtvdXQuaWQgfSB9KTtcclxuXHJcbiAgY29uc3Qgd29ya291dEV4ZXJjaXNlID0gYXdhaXQgcHJpc21hLndvcmtvdXRFeGVyY2lzZS5jcmVhdGUoe1xyXG4gICAgZGF0YToge1xyXG4gICAgICB3b3Jrb3V0SWQ6IHdvcmtvdXQuaWQsXHJcbiAgICAgIGV4ZXJjaXNlSWQ6IGV4ZXJjaXNlLmlkLFxyXG4gICAgICBvcmRlcjogY3VycmVudENvdW50XHJcbiAgICB9LFxyXG4gICAgaW5jbHVkZTogeyBleGVyY2lzZTogdHJ1ZSwgc2V0czogdHJ1ZSB9XHJcbiAgfSk7XHJcblxyXG4gIHJldHVybiBOZXh0UmVzcG9uc2UuanNvbihcclxuICAgIHtcclxuICAgICAgaWQ6IHdvcmtvdXRFeGVyY2lzZS5pZCxcclxuICAgICAgd29ya291dElkOiB3b3Jrb3V0RXhlcmNpc2Uud29ya291dElkLFxyXG4gICAgICBleGVyY2lzZUlkOiB3b3Jrb3V0RXhlcmNpc2UuZXhlcmNpc2VJZCxcclxuICAgICAgb3JkZXI6IHdvcmtvdXRFeGVyY2lzZS5vcmRlcixcclxuICAgICAgZXhlcmNpc2U6IHtcclxuICAgICAgICAuLi53b3Jrb3V0RXhlcmNpc2UuZXhlcmNpc2UsXHJcbiAgICAgICAgY3JlYXRlZEF0OiB3b3Jrb3V0RXhlcmNpc2UuZXhlcmNpc2UuY3JlYXRlZEF0LnRvSVNPU3RyaW5nKCksXHJcbiAgICAgICAgdXBkYXRlZEF0OiB3b3Jrb3V0RXhlcmNpc2UuZXhlcmNpc2UudXBkYXRlZEF0LnRvSVNPU3RyaW5nKClcclxuICAgICAgfSxcclxuICAgICAgc2V0czogW11cclxuICAgIH0sXHJcbiAgICB7IHN0YXR1czogMjAxIH1cclxuICApO1xyXG59XHJcbiJdLCJuYW1lcyI6WyJOZXh0UmVzcG9uc2UiLCJnZXRTZXJ2ZXJTZXNzaW9uIiwiYXV0aE9wdGlvbnMiLCJwcmlzbWEiLCJQT1NUIiwicmVxdWVzdCIsInBhcmFtcyIsInNlc3Npb24iLCJ1c2VyIiwianNvbiIsImVycm9yIiwic3RhdHVzIiwidXNlcklkIiwiaWQiLCJ3b3Jrb3V0IiwiZmluZEZpcnN0Iiwid2hlcmUiLCJ3b3Jrb3V0SWQiLCJib2R5IiwiY2F0Y2giLCJleGVyY2lzZUlkIiwiZXhlcmNpc2UiLCJleGVyY2lzZUNhdGFsb2ciLCJmaW5kVW5pcXVlIiwiY3VycmVudENvdW50Iiwid29ya291dEV4ZXJjaXNlIiwiY291bnQiLCJjcmVhdGUiLCJkYXRhIiwib3JkZXIiLCJpbmNsdWRlIiwic2V0cyIsImNyZWF0ZWRBdCIsInRvSVNPU3RyaW5nIiwidXBkYXRlZEF0Il0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(rsc)/./src/app/api/workouts/[workoutId]/exercises/route.ts\n");

/***/ }),

/***/ "(rsc)/./src/lib/auth.ts":
/*!*************************!*\
  !*** ./src/lib/auth.ts ***!
  \*************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   authOptions: () => (/* binding */ authOptions),\n/* harmony export */   hashPassword: () => (/* binding */ hashPassword)\n/* harmony export */ });\n/* harmony import */ var next_auth_providers_credentials__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! next-auth/providers/credentials */ \"(rsc)/./node_modules/next-auth/providers/credentials.js\");\n/* harmony import */ var bcryptjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! bcryptjs */ \"(rsc)/./node_modules/bcryptjs/index.js\");\n/* harmony import */ var bcryptjs__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(bcryptjs__WEBPACK_IMPORTED_MODULE_1__);\n/* harmony import */ var _lib_db__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @/lib/db */ \"(rsc)/./src/lib/db.ts\");\n/**\r\n * Authentication configuration (NextAuth v4, Credentials provider).\r\n *\r\n * Phase 0.3 — Auth is fully wired here and enforced server-side via\r\n * `src/middleware.ts`, which guards all protected route groups.\r\n */ \n\n\nconst authOptions = {\n    session: {\n        strategy: \"jwt\",\n        maxAge: 30 * 24 * 60 * 60 // 30 days\n    },\n    pages: {\n        signIn: \"/login\"\n    },\n    providers: [\n        (0,next_auth_providers_credentials__WEBPACK_IMPORTED_MODULE_0__[\"default\"])({\n            name: \"Credentials\",\n            credentials: {\n                email: {\n                    label: \"Email\",\n                    type: \"email\"\n                },\n                password: {\n                    label: \"Password\",\n                    type: \"password\"\n                }\n            },\n            async authorize (credentials) {\n                if (!credentials?.email || !credentials?.password) {\n                    return null;\n                }\n                const user = await _lib_db__WEBPACK_IMPORTED_MODULE_2__.prisma.user.findUnique({\n                    where: {\n                        email: credentials.email.toLowerCase().trim()\n                    }\n                });\n                if (!user) {\n                    return null;\n                }\n                const isValidPassword = await bcryptjs__WEBPACK_IMPORTED_MODULE_1___default().compare(credentials.password, user.passwordHash);\n                if (!isValidPassword) {\n                    return null;\n                }\n                return {\n                    id: user.id,\n                    email: user.email,\n                    name: user.name ?? undefined\n                };\n            }\n        })\n    ],\n    callbacks: {\n        async jwt ({ token, user }) {\n            if (user) {\n                token.id = user.id;\n            }\n            return token;\n        },\n        async session ({ session, token }) {\n            if (session.user) {\n                session.user.id = token.id;\n            }\n            return session;\n        }\n    },\n    secret: process.env.NEXTAUTH_SECRET\n};\n/** Hash a plaintext password for storage. Used by the register API route. */ async function hashPassword(plainTextPassword) {\n    const SALT_ROUNDS = 10;\n    return bcryptjs__WEBPACK_IMPORTED_MODULE_1___default().hash(plainTextPassword, SALT_ROUNDS);\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9zcmMvbGliL2F1dGgudHMiLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7Ozs7O0NBS0MsR0FFaUU7QUFDcEM7QUFDSTtBQUUzQixNQUFNRyxjQUErQjtJQUMxQ0MsU0FBUztRQUNQQyxVQUFVO1FBQ1ZDLFFBQVEsS0FBSyxLQUFLLEtBQUssR0FBRyxVQUFVO0lBQ3RDO0lBQ0FDLE9BQU87UUFDTEMsUUFBUTtJQUNWO0lBQ0FDLFdBQVc7UUFDVFQsMkVBQW1CQSxDQUFDO1lBQ2xCVSxNQUFNO1lBQ05DLGFBQWE7Z0JBQ1hDLE9BQU87b0JBQUVDLE9BQU87b0JBQVNDLE1BQU07Z0JBQVE7Z0JBQ3ZDQyxVQUFVO29CQUFFRixPQUFPO29CQUFZQyxNQUFNO2dCQUFXO1lBQ2xEO1lBQ0EsTUFBTUUsV0FBVUwsV0FBVztnQkFDekIsSUFBSSxDQUFDQSxhQUFhQyxTQUFTLENBQUNELGFBQWFJLFVBQVU7b0JBQ2pELE9BQU87Z0JBQ1Q7Z0JBRUEsTUFBTUUsT0FBTyxNQUFNZiwyQ0FBTUEsQ0FBQ2UsSUFBSSxDQUFDQyxVQUFVLENBQUM7b0JBQ3hDQyxPQUFPO3dCQUFFUCxPQUFPRCxZQUFZQyxLQUFLLENBQUNRLFdBQVcsR0FBR0MsSUFBSTtvQkFBRztnQkFDekQ7Z0JBRUEsSUFBSSxDQUFDSixNQUFNO29CQUNULE9BQU87Z0JBQ1Q7Z0JBRUEsTUFBTUssa0JBQWtCLE1BQU1yQix1REFBYyxDQUFDVSxZQUFZSSxRQUFRLEVBQUVFLEtBQUtPLFlBQVk7Z0JBQ3BGLElBQUksQ0FBQ0YsaUJBQWlCO29CQUNwQixPQUFPO2dCQUNUO2dCQUVBLE9BQU87b0JBQ0xHLElBQUlSLEtBQUtRLEVBQUU7b0JBQ1hiLE9BQU9LLEtBQUtMLEtBQUs7b0JBQ2pCRixNQUFNTyxLQUFLUCxJQUFJLElBQUlnQjtnQkFDckI7WUFDRjtRQUNGO0tBQ0Q7SUFDREMsV0FBVztRQUNULE1BQU1DLEtBQUksRUFBRUMsS0FBSyxFQUFFWixJQUFJLEVBQUU7WUFDdkIsSUFBSUEsTUFBTTtnQkFDUlksTUFBTUosRUFBRSxHQUFHUixLQUFLUSxFQUFFO1lBQ3BCO1lBQ0EsT0FBT0k7UUFDVDtRQUNBLE1BQU16QixTQUFRLEVBQUVBLE9BQU8sRUFBRXlCLEtBQUssRUFBRTtZQUM5QixJQUFJekIsUUFBUWEsSUFBSSxFQUFFO2dCQUNmYixRQUFRYSxJQUFJLENBQXFCUSxFQUFFLEdBQUdJLE1BQU1KLEVBQUU7WUFDakQ7WUFDQSxPQUFPckI7UUFDVDtJQUNGO0lBQ0EwQixRQUFRQyxRQUFRQyxHQUFHLENBQUNDLGVBQWU7QUFDckMsRUFBRTtBQUVGLDJFQUEyRSxHQUNwRSxlQUFlQyxhQUFhQyxpQkFBeUI7SUFDMUQsTUFBTUMsY0FBYztJQUNwQixPQUFPbkMsb0RBQVcsQ0FBQ2tDLG1CQUFtQkM7QUFDeEMiLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly9neW1sb2ctYXBwLy4vc3JjL2xpYi9hdXRoLnRzPzY2OTIiXSwic291cmNlc0NvbnRlbnQiOlsiLyoqXHJcbiAqIEF1dGhlbnRpY2F0aW9uIGNvbmZpZ3VyYXRpb24gKE5leHRBdXRoIHY0LCBDcmVkZW50aWFscyBwcm92aWRlcikuXHJcbiAqXHJcbiAqIFBoYXNlIDAuMyDigJQgQXV0aCBpcyBmdWxseSB3aXJlZCBoZXJlIGFuZCBlbmZvcmNlZCBzZXJ2ZXItc2lkZSB2aWFcclxuICogYHNyYy9taWRkbGV3YXJlLnRzYCwgd2hpY2ggZ3VhcmRzIGFsbCBwcm90ZWN0ZWQgcm91dGUgZ3JvdXBzLlxyXG4gKi9cclxuaW1wb3J0IHR5cGUgeyBOZXh0QXV0aE9wdGlvbnMgfSBmcm9tICduZXh0LWF1dGgnO1xyXG5pbXBvcnQgQ3JlZGVudGlhbHNQcm92aWRlciBmcm9tICduZXh0LWF1dGgvcHJvdmlkZXJzL2NyZWRlbnRpYWxzJztcclxuaW1wb3J0IGJjcnlwdCBmcm9tICdiY3J5cHRqcyc7XHJcbmltcG9ydCB7IHByaXNtYSB9IGZyb20gJ0AvbGliL2RiJztcclxuXHJcbmV4cG9ydCBjb25zdCBhdXRoT3B0aW9uczogTmV4dEF1dGhPcHRpb25zID0ge1xyXG4gIHNlc3Npb246IHtcclxuICAgIHN0cmF0ZWd5OiAnand0JyxcclxuICAgIG1heEFnZTogMzAgKiAyNCAqIDYwICogNjAgLy8gMzAgZGF5c1xyXG4gIH0sXHJcbiAgcGFnZXM6IHtcclxuICAgIHNpZ25JbjogJy9sb2dpbidcclxuICB9LFxyXG4gIHByb3ZpZGVyczogW1xyXG4gICAgQ3JlZGVudGlhbHNQcm92aWRlcih7XHJcbiAgICAgIG5hbWU6ICdDcmVkZW50aWFscycsXHJcbiAgICAgIGNyZWRlbnRpYWxzOiB7XHJcbiAgICAgICAgZW1haWw6IHsgbGFiZWw6ICdFbWFpbCcsIHR5cGU6ICdlbWFpbCcgfSxcclxuICAgICAgICBwYXNzd29yZDogeyBsYWJlbDogJ1Bhc3N3b3JkJywgdHlwZTogJ3Bhc3N3b3JkJyB9XHJcbiAgICAgIH0sXHJcbiAgICAgIGFzeW5jIGF1dGhvcml6ZShjcmVkZW50aWFscykge1xyXG4gICAgICAgIGlmICghY3JlZGVudGlhbHM/LmVtYWlsIHx8ICFjcmVkZW50aWFscz8ucGFzc3dvcmQpIHtcclxuICAgICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgY29uc3QgdXNlciA9IGF3YWl0IHByaXNtYS51c2VyLmZpbmRVbmlxdWUoe1xyXG4gICAgICAgICAgd2hlcmU6IHsgZW1haWw6IGNyZWRlbnRpYWxzLmVtYWlsLnRvTG93ZXJDYXNlKCkudHJpbSgpIH1cclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgaWYgKCF1c2VyKSB7XHJcbiAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGNvbnN0IGlzVmFsaWRQYXNzd29yZCA9IGF3YWl0IGJjcnlwdC5jb21wYXJlKGNyZWRlbnRpYWxzLnBhc3N3b3JkLCB1c2VyLnBhc3N3b3JkSGFzaCk7XHJcbiAgICAgICAgaWYgKCFpc1ZhbGlkUGFzc3dvcmQpIHtcclxuICAgICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgIGlkOiB1c2VyLmlkLFxyXG4gICAgICAgICAgZW1haWw6IHVzZXIuZW1haWwsXHJcbiAgICAgICAgICBuYW1lOiB1c2VyLm5hbWUgPz8gdW5kZWZpbmVkXHJcbiAgICAgICAgfTtcclxuICAgICAgfVxyXG4gICAgfSlcclxuICBdLFxyXG4gIGNhbGxiYWNrczoge1xyXG4gICAgYXN5bmMgand0KHsgdG9rZW4sIHVzZXIgfSkge1xyXG4gICAgICBpZiAodXNlcikge1xyXG4gICAgICAgIHRva2VuLmlkID0gdXNlci5pZDtcclxuICAgICAgfVxyXG4gICAgICByZXR1cm4gdG9rZW47XHJcbiAgICB9LFxyXG4gICAgYXN5bmMgc2Vzc2lvbih7IHNlc3Npb24sIHRva2VuIH0pIHtcclxuICAgICAgaWYgKHNlc3Npb24udXNlcikge1xyXG4gICAgICAgIChzZXNzaW9uLnVzZXIgYXMgeyBpZD86IHN0cmluZyB9KS5pZCA9IHRva2VuLmlkIGFzIHN0cmluZztcclxuICAgICAgfVxyXG4gICAgICByZXR1cm4gc2Vzc2lvbjtcclxuICAgIH1cclxuICB9LFxyXG4gIHNlY3JldDogcHJvY2Vzcy5lbnYuTkVYVEFVVEhfU0VDUkVUXHJcbn07XHJcblxyXG4vKiogSGFzaCBhIHBsYWludGV4dCBwYXNzd29yZCBmb3Igc3RvcmFnZS4gVXNlZCBieSB0aGUgcmVnaXN0ZXIgQVBJIHJvdXRlLiAqL1xyXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaGFzaFBhc3N3b3JkKHBsYWluVGV4dFBhc3N3b3JkOiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZz4ge1xyXG4gIGNvbnN0IFNBTFRfUk9VTkRTID0gMTA7XHJcbiAgcmV0dXJuIGJjcnlwdC5oYXNoKHBsYWluVGV4dFBhc3N3b3JkLCBTQUxUX1JPVU5EUyk7XHJcbn1cclxuIl0sIm5hbWVzIjpbIkNyZWRlbnRpYWxzUHJvdmlkZXIiLCJiY3J5cHQiLCJwcmlzbWEiLCJhdXRoT3B0aW9ucyIsInNlc3Npb24iLCJzdHJhdGVneSIsIm1heEFnZSIsInBhZ2VzIiwic2lnbkluIiwicHJvdmlkZXJzIiwibmFtZSIsImNyZWRlbnRpYWxzIiwiZW1haWwiLCJsYWJlbCIsInR5cGUiLCJwYXNzd29yZCIsImF1dGhvcml6ZSIsInVzZXIiLCJmaW5kVW5pcXVlIiwid2hlcmUiLCJ0b0xvd2VyQ2FzZSIsInRyaW0iLCJpc1ZhbGlkUGFzc3dvcmQiLCJjb21wYXJlIiwicGFzc3dvcmRIYXNoIiwiaWQiLCJ1bmRlZmluZWQiLCJjYWxsYmFja3MiLCJqd3QiLCJ0b2tlbiIsInNlY3JldCIsInByb2Nlc3MiLCJlbnYiLCJORVhUQVVUSF9TRUNSRVQiLCJoYXNoUGFzc3dvcmQiLCJwbGFpblRleHRQYXNzd29yZCIsIlNBTFRfUk9VTkRTIiwiaGFzaCJdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(rsc)/./src/lib/auth.ts\n");

/***/ }),

/***/ "(rsc)/./src/lib/db.ts":
/*!***********************!*\
  !*** ./src/lib/db.ts ***!
  \***********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__),\n/* harmony export */   prisma: () => (/* binding */ prisma)\n/* harmony export */ });\n/* harmony import */ var _prisma_client__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @prisma/client */ \"@prisma/client\");\n/* harmony import */ var _prisma_client__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_prisma_client__WEBPACK_IMPORTED_MODULE_0__);\n/**\r\n * Prisma client singleton.\r\n *\r\n * In development, Next.js hot-reloads modules which would otherwise create\r\n * a new PrismaClient (and new DB connection pool) on every reload. We cache\r\n * the instance on the Node global object to prevent connection exhaustion.\r\n */ \nconst prisma = global.__prisma ?? new _prisma_client__WEBPACK_IMPORTED_MODULE_0__.PrismaClient({\n    log:  true ? [\n        \"warn\",\n        \"error\"\n    ] : 0\n});\nif (true) {\n    global.__prisma = prisma;\n}\n/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (prisma);\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9zcmMvbGliL2RiLnRzIiwibWFwcGluZ3MiOiI7Ozs7Ozs7QUFBQTs7Ozs7O0NBTUMsR0FDNkM7QUFPdkMsTUFBTUMsU0FDWEMsT0FBT0MsUUFBUSxJQUNmLElBQUlILHdEQUFZQSxDQUFDO0lBQ2ZJLEtBQUtDLEtBQXlCLEdBQWdCO1FBQUM7UUFBUTtLQUFRLEdBQUcsQ0FBUztBQUM3RSxHQUFHO0FBRUwsSUFBSUEsSUFBeUIsRUFBYztJQUN6Q0gsT0FBT0MsUUFBUSxHQUFHRjtBQUNwQjtBQUVBLGlFQUFlQSxNQUFNQSxFQUFDIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vZ3ltbG9nLWFwcC8uL3NyYy9saWIvZGIudHM/OWU0ZiJdLCJzb3VyY2VzQ29udGVudCI6WyIvKipcclxuICogUHJpc21hIGNsaWVudCBzaW5nbGV0b24uXHJcbiAqXHJcbiAqIEluIGRldmVsb3BtZW50LCBOZXh0LmpzIGhvdC1yZWxvYWRzIG1vZHVsZXMgd2hpY2ggd291bGQgb3RoZXJ3aXNlIGNyZWF0ZVxyXG4gKiBhIG5ldyBQcmlzbWFDbGllbnQgKGFuZCBuZXcgREIgY29ubmVjdGlvbiBwb29sKSBvbiBldmVyeSByZWxvYWQuIFdlIGNhY2hlXHJcbiAqIHRoZSBpbnN0YW5jZSBvbiB0aGUgTm9kZSBnbG9iYWwgb2JqZWN0IHRvIHByZXZlbnQgY29ubmVjdGlvbiBleGhhdXN0aW9uLlxyXG4gKi9cclxuaW1wb3J0IHsgUHJpc21hQ2xpZW50IH0gZnJvbSAnQHByaXNtYS9jbGllbnQnO1xyXG5cclxuZGVjbGFyZSBnbG9iYWwge1xyXG4gIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby12YXJcclxuICB2YXIgX19wcmlzbWE6IFByaXNtYUNsaWVudCB8IHVuZGVmaW5lZDtcclxufVxyXG5cclxuZXhwb3J0IGNvbnN0IHByaXNtYTogUHJpc21hQ2xpZW50ID1cclxuICBnbG9iYWwuX19wcmlzbWEgPz9cclxuICBuZXcgUHJpc21hQ2xpZW50KHtcclxuICAgIGxvZzogcHJvY2Vzcy5lbnYuTk9ERV9FTlYgPT09ICdkZXZlbG9wbWVudCcgPyBbJ3dhcm4nLCAnZXJyb3InXSA6IFsnZXJyb3InXVxyXG4gIH0pO1xyXG5cclxuaWYgKHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSAncHJvZHVjdGlvbicpIHtcclxuICBnbG9iYWwuX19wcmlzbWEgPSBwcmlzbWE7XHJcbn1cclxuXHJcbmV4cG9ydCBkZWZhdWx0IHByaXNtYTtcclxuIl0sIm5hbWVzIjpbIlByaXNtYUNsaWVudCIsInByaXNtYSIsImdsb2JhbCIsIl9fcHJpc21hIiwibG9nIiwicHJvY2VzcyJdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(rsc)/./src/lib/db.ts\n");

/***/ })

};
;

// load runtime
var __webpack_require__ = require("../../../../../webpack-runtime.js");
__webpack_require__.C(exports);
var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
var __webpack_exports__ = __webpack_require__.X(0, ["vendor-chunks/next","vendor-chunks/next-auth","vendor-chunks/@babel","vendor-chunks/jose","vendor-chunks/openid-client","vendor-chunks/bcryptjs","vendor-chunks/oauth","vendor-chunks/object-hash","vendor-chunks/preact","vendor-chunks/uuid","vendor-chunks/preact-render-to-string","vendor-chunks/cookie","vendor-chunks/oidc-token-hash","vendor-chunks/@panva"], () => (__webpack_exec__("(rsc)/./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute&page=%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fworkouts%2F%5BworkoutId%5D%2Fexercises%2Froute.ts&appDir=C%3A%5CUsers%5CYoga%5Cgymlog_company%5Cgymlog-app%5Csrc%5Capp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=C%3A%5CUsers%5CYoga%5Cgymlog_company%5Cgymlog-app&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D!")));
module.exports = __webpack_exports__;

})();