# Feature Flag System

A full‑stack system that decouples deploying code from releasing features.
It includes a **flag service** (REST API + evaluation engine), an **admin UI** (React), and a **client SDK** for host applications.

## What This System Does

- Toggle features on/off globally, per environment.
- Gradually roll out features to a percentage of users using consistent hashing.
- Target specific users (beta testers).
- Maintain an append‑only audit log of every change.
- Provide a React admin UI for managing flags.
- Offer a thin SDK for applications to evaluate flags safely.

## Setup & Configuration

### Prerequisites

- Node.js (v18+)
- npm

### Service configuration

Environment variables (in `flag-service/.env` or exported):

- `PORT` – server port (default: `3000`)
- `DB_PATH` – SQLite database file path (default: `./flags.db`)
- `ENVIRONMENTS` – comma‑separated list of allowed environments (default: `staging,production`)

### Admin UI

The UI runs on port 5173 and proxies API requests to the flag service (see `vite.config.ts`).

## Running the Service

```bash
cd flag-service
npm install
npm start
```

## Running the Admin UI

```bash
cd flag-admin-ui
npm install
npm run dev
```

Open `http://localhost:5173`.

## Running Tests

```bash
# Service tests
cd flag-service
npm test

# SDK tests
cd flag-sdk
npm test
```

## The Flag Model & Environments

A flag has:

- `key` (unique identifier)
- `description`
- per‑environment settings: `enabled`, `rolloutPercentage`, `targeting` list

Environments (e.g. `staging`, `production`) are fully isolated – changing a flag in one environment never affects another.

## Evaluating a Flag

Evaluation is performed via `GET /evaluate?flag=<key>&user=<userId>&env=<env>` and returns a JSON object with `enabled` and `reason`.

### The Evaluation Order

1. Flag not found → `FLAG_NOT_FOUND` (off)
2. Environment not found or explicitly disabled → `FLAG_OFF_IN_ENV` (off)
3. User is in the targeting list → `TARGETED` (on)
4. Rollout percentage is configured → hash decides (`ROLLOUT`)
5. Otherwise → `GLOBAL_ON` (on)

An off flag always returns off, even if the user is targeted.

## Percentage Rollouts & The Hash Strategy

To enable consistent, reproducible assignment without storing per‑user data, we hash the combination of the flag key and the user ID:

```text
bucket = SHA256(flagKey + ":" + userId) % 10000
```

- The user is enabled if `bucket < (percentage * 100)`.
- The flag key is part of the input so that different flags produce different assignments.
- The hash is deterministic, so the same user always falls into the same bucket.
- Increasing the percentage only adds users – nobody already enabled is removed.

## User Targeting

Specific user IDs can be added to a flag's targeting list per environment.
A targeted user will always receive the flag (reason: `TARGETED`) as long as the flag is enabled in that environment.

## Flag History

Every mutating action (create, toggle, rollout change, targeting modification) is logged in an append‑only audit log table.

Each entry records:

- `actor` (who made the change)
- `timestamp`
- `action` (e.g. `FLAG_CREATED`, `FLAG_TOGGLED`)
- `previous_value` and `new_value`

The history can be retrieved via the API and is displayed in the admin UI.

## Using the SDK

The SDK (`flag-sdk/`) provides a simple client:

```typescript
import { FeatureFlagClient } from './flag-sdk/src/index';

const flags = new FeatureFlagClient('http://localhost:3000', 'production');

async function check() {
  const showNewUI = await flags.isEnabled('new_ui', 'user123', false);
  // fallback is false when service is unreachable
}
```

- Initialise with the service URL and environment.
- `isEnabled(flagKey, userId, defaultValue)` returns a `Promise<boolean>`.
- Safe default: if the service is unavailable, it returns `defaultValue` (typically `false`).

## Known Limitations

- No authentication/authorisation built in (identity passed via `X-Actor` header, trusted).
- SQLite is used for simplicity; not suitable for very high write loads.
- The hashing function uses SHA‑256 (built into Node.js) and assumes the user ID is a string.