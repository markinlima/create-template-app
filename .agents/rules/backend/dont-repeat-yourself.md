---

paths:

- "apps/backend/**"
- "packages/backend/**"
- "packages/shared/routes/**"

---

# Don't repeat yourself: one business rule, one route

The backend follows the same idea as the web rule
[dont-repeat-yourself](../web/structure/dont-repeat-yourself.md): share what is
the same, keep apart what only looks the same. **A route, a handler or a
contract never serves two business rules.** If two operations are alike but
follow different rules, each gets its own route, its own contract and its own
handler, even when the code is identical today.

## The test

One question: **would a change to one case force a change to the other?** If
each can change on its own, they are two business rules.

Keep them apart when any of these differs:

- the request (the body, the params, the response);
- the validation and the rules for what is allowed;
- the side effects (notifications, cache, events, audit, jobs);
- who can call it (permissions) and the states it accepts;
- the errors it raises.

## Why: monitoring and per-action behavior

A route per rule is not only tidy. It is what makes an action **visible and
controllable on its own**:

- **Monitoring.** Logs, metrics, traces, alerts and rate limits are keyed by
  route (and by `operationId`). When "deactivate a person" is its own route, a
  dashboard or an alert can count it, time it and watch its errors. When it was
  a `PATCH` of the edit route, nothing told it apart from a name change; to
  monitor it you would have to add a flag to the request and an `if` inside the
  monitoring code, and keep that `if` in sync with the handler.
- **Behavior that belongs to one action.** A notification, an audit event, a
  cache invalidation, a permission, a rate limit or a webhook that should only
  happen when a person is deactivated needs no condition inside a shared
  handler: it lives in the handler of that route.
- **Cost.** An extra route is a few lines and a contract. A flag, an `if` and the
  tests that guard every branch of a shared handler cost more, forever.

Prefer the extra route every time the alternative is "add a prop (or a field in
the body) to tell the cases apart".

## What this means for routes

- **`PATCH` edits data. It does not run an action.** Changing the active flag of
  a person, pausing a member, canceling a charge, marking it paid: each is its
  own action with its own route (`POST /people/:id/deactivate`,
  `POST /people/:id/activate`), named for what it does. Never put a
  state flag (`active`, `status`, `paused`) in the body of the edit route to
  trigger it, and never send an empty or nearly empty `PATCH` to flip a state.
- **Create and edit are two routes, and two contracts.** They can share the
  fields of the data (a shared schema of fields), but each declares its own body,
  response and rules. The edit route never takes a field that belongs to an
  action.
- **One handler per route.** Do not point two routes at one handler that
  branches on the route, a flag or the body (`if (body.mode === ...)`). Two
  similar handlers are fine.
- **One `operationId` per rule.** The generated client then has one hook per
  rule, and each caller depends only on its own.
- **Do not add a flag that switches the business rule** (`mode`, `type`,
  `force`, `isAdmin`) to a route to make it serve another case.

## What can be shared

Only what is generic and has no business rule inside:

- the mappers (row to model), query helpers, formatting and parsing;
- a schema of plain fields, used by contracts that are otherwise separate;
- the plugins of a request (auth, validation, errors).

A service function that runs a business rule (for instance, "settle a charge")
is used by every route that triggers that same rule, and by none that triggers
another.

## When in doubt

Whether two operations follow the same business rule is a product decision. If
it is not clear from the code, ask the user before merging them
([plan-before-implementing](../ai/plan-before-implementing.md)).

## Don'ts

- Don't flip a state through the edit route.
- Don't send a `PATCH` with an empty or near-empty body to trigger an action.
- Don't reuse one handler or one contract for two rules because they look alike.
- Don't make one route serve "all" and "some" by an optional list: "pay all" and
  "pay selected" are two routes, and so are the services behind them.
- Don't add a `mode`/`type`/`force` field to a route to cover another rule.
