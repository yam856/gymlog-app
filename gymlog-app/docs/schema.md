# Gymlog - Data Schema Documentation

**Status:** Approved for Phase 1 implementation
**Database:** MongoDB (via Mongoose ODM)

## Rationale for Database Choice

MongoDB was selected over a relational store (Postgres/Prisma) because:

1. The existing `models/` directory already used Mongoose-style naming and patterns.
2. Workout data is naturally document-shaped (a Workout "owns" a nested/related list of
   Sets grouped by Exercise) and benefits from flexible schema evolution (e.g., optional
   RPE, notes fields) without migrations.
3. No cross-entity relational joins are required beyond simple ownership
   (User -> Workout -> Set), which Mongoose `ref` + `populate` handles adequately for MVP
   scale.

This decision resolves **Open Question #2** from the PM's development plan.

---

## Entity Relationship Overview

```
User (1) ---- (N) Workout ---- (N) Set ---- (1) Exercise
                                  |
                                  +-- belongs to exactly one Workout + one Exercise

Exercise (global library, optionally user-created)
```

- A `User` owns many `Workout` documents.
- A `Workout` owns many `Set` documents (embedded-by-reference for query flexibility).
- A `Set` always references exactly one `Exercise` and belongs to exactly one `Workout`.
- `Exercise` documents are global (seeded library) but may optionally carry a `createdBy`
  field for user-created custom exercises (resolves Open Question #3: **both** global and
  per-user exercises are supported; global exercises have `createdBy: null`).

---

## Collections

### `User`

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | auto |
| `email` | String | required, unique, lowercase, validated format |
| `passwordHash` | String | required, bcrypt hash (never returned in API responses) |
| `name` | String | required, 1-60 chars |
| `refreshTokens` | [String] | hashed refresh tokens currently valid for this user (supports multi-device + logout invalidation) |
| `createdAt` / `updatedAt` | Date | auto (timestamps) |

### `Exercise`

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | auto |
| `name` | String | required, unique per `createdBy` scope |
| `muscleGroup` | String | required, enum: `chest, back, legs, shoulders, arms, core, full_body, cardio, other` |
| `equipment` | String | optional, enum: `barbell, dumbbell, machine, bodyweight, cable, kettlebell, other` |
| `createdBy` | ObjectId (ref `User`) | nullable - `null` = global/seeded exercise |
| `createdAt` / `updatedAt` | Date | auto |

### `Workout`

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | auto |
| `user` | ObjectId (ref `User`) | required, indexed - enforces data ownership |
| `title` | String | optional, defaults to `"Workout on <date>"` |
| `status` | String | enum: `in_progress`, `completed` - default `in_progress` |
| `startedAt` | Date | required, default `Date.now` on creation |
| `completedAt` | Date | nullable - set only when workout is finished |
| `notes` | String | optional, max 500 chars |
| `createdAt` / `updatedAt` | Date | auto |

### `Set`

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | auto |
| `workout` | ObjectId (ref `Workout`) | required, indexed |
| `exercise` | ObjectId (ref `Exercise`) | required |
| `setNumber` | Number | required, integer, min 1 (order within the exercise for that workout) |
| `reps` | Number | required, integer, **min 0** (0 allowed for failed rep attempts), rejected if negative |
| `weight` | Number | required, **min 0**, rejected if negative |
| `unit` | String | enum: `kg`, `lb` - default `kg` |
| `rpe` | Number | optional, min 1, max 10 |
| `notes` | String | optional, max 280 chars |
| `createdAt` / `updatedAt` | Date | auto |

---

## Referential Integrity Rules

1. **Ownership enforcement:** Every query for `Workout` or `Set` must be scoped by the
   authenticated `req.user.id` at the controller layer (never trust client-supplied
   `userId`).
2. **Cascading delete:** Deleting a `Workout` triggers a `pre('findOneAndDelete')` /
   service-layer hook that deletes all `Set` documents where `set.workout === workout._id`.
   Covered by an integration test (`server/tests/workout.integration.test.js`).
3. **Validation is enforced at the Mongoose schema layer** (required fields, enums, min
   values) **and re-validated at the controller layer** before persistence, so API clients
   always receive a consistent `400` error shape rather than a raw Mongoose
   `ValidationError`.

---

## Shared Contract

To avoid silent field mismatches between client and server (flagged as a Missing item in
the repo analysis), field names, enums, and validation constraints above are mirrored in
`shared/constants.js`, which is imported by both `client` and `server` where applicable
(e.g., `MUSCLE_GROUPS`, `WEIGHT_UNITS`, `WORKOUT_STATUS`).
