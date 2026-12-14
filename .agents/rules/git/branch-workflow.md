# Trunk-based branch workflow

This describes the branching strategy/process used on projects that follow
it — separate from [branches.md](./branches.md), which covers how an
individual branch is _named_. This rule covers how branches _flow_ into
each other.

## Trunk branches

Three possible trunk branches, in flow order:

- **`dev`** — the main, most unstable trunk. Receives pull requests from
  every developer. No automatic deploy. Exists purely as the shared
  reference point so all devs converge their changes in one place.
- **`staging`** — optional, not every project has it. A more stable
  snapshot of `dev`: builds an RC image and auto-deploys it to a
  development/staging environment. Exists so QA can catch a leftover
  artifact or a bad UI/code decision before it reaches production.
- **`main`** — the final trunk. Only code that's been fully tested (both
  automated tests and QA) lands here. Every merge into `main` is normally a
  new, versioned release, ready for automatic production deploy.

`staging` is optional per project — **check whether it exists
(`git branch -a` / `git ls-remote --heads`) before assuming a repo uses the
full `dev -> staging -> main` flow.**

## The flow

There are two flows. Pick the one that matches the repo, by whether a
`staging` branch exists on origin:

```
with staging:     <feature/bugfix/refactor/etc branch> -> dev -> staging -> main
without staging:  <feature/bugfix/refactor/etc branch> -> dev -> main
```

- **With `staging`**: a PR from `dev` to `main` is **forbidden**. `main` is
  reached only from `staging`, after QA on the RC.
- **Without `staging`**: `dev` is the last step before `main`, so a PR from
  `dev` to `main` is the normal promotion, and it is allowed. The rule that
  forbids it does not apply, because `staging` does not exist.

In both flows, a feature/bugfix/refactor branch never targets `staging` or
`main` directly. Its PR targets `dev`.

The flow must never be broken — the only allowed exception is a `hotfix`
branch (see the `hotfix` type in [branches.md](./branches.md)).

Every set of commits that represents one feature, bugfix, refactor, etc gets
its own branch (named per [branches.md](./branches.md)) and a pull request
targeting `dev`. Don't target `staging` or `main` directly with that kind of
work — they're only ever reached by a PR/merge that already went through
`dev` (and `staging`, when it exists).

How a release is cut from `main` (or `staging`): tags, version, checks and the
per-project format are in [releases.md](./releases.md).

## Rules

- **Never push directly to `main`, `staging`, or `dev`.** Every change to a
  trunk branch happens through a pull request, never a direct push. This
  repo can't use GitHub's branch protection rules to enforce that
  server-side (it requires GitHub Pro on a private repo), so
  `.githooks/pre-push` enforces it locally instead — run
  `git config core.hooksPath .githooks` once per clone (the devcontainer
  does this automatically via `postCreateCommand`). It's not a substitute
  for actually following this rule: `git push --no-verify` bypasses it like
  any other git hook.
- Pull requests can be rejected by automated checks or human reviewers —
  don't treat a PR as a formality; make sure it can plausibly pass review
  (tests, lint, nothing suspicious) before opening it.
- A feature/bugfix/refactor branch is created off `dev` and its PR targets
  `dev`. Promotion from `dev` to `staging` to `main` is a separate step in
  the process, not something a feature branch's PR does directly.
- A `hotfix` branch is the only case allowed to skip part of this flow.

## Delete a branch once it is done

A branch lives only until its work lands. When it has been merged into another
branch (normally the pull request into `dev`, or a hotfix into its trunk), delete
it, **local and remote**, so the branch list only shows work still open and nobody
has to guess which branches were already merged.

- **When**: right after the pull request is merged, or after a manual merge into
  another branch. A branch whose PR was closed without merging is not "done":
  ask the user before deleting it.
- **Prove it was merged first.** A squash or rebase merge leaves no merge commit,
  so `git branch --merged` does not see it. The proof is the PR state
  (`gh pr view <branch> --json state,mergedAt`), or, for a manual merge,
  `git branch --merged <target>`. Never delete on a hunch.
- **How**:
  1. Leave the branch (`git switch dev && git pull`) and `git fetch --prune`.
  2. Local: `git branch -d <branch>`. If git refuses only because the merge was a
     squash or a rebase and the PR is merged, `git branch -D <branch>` is
     allowed. Any other refusal means there is unmerged work: stop and ask.
  3. Remote: `git push origin --delete <branch>`, unless GitHub already deleted it
     when the PR merged. The recommended setting is "Automatically delete head
     branches" on the repository (`gh repo edit --delete-branch-on-merge`), which
     only covers the remote side; the local branch still needs step 2.
- **Cleaning up what already piled up**: list the candidates
  (`gh pr list --state merged --json headRefName,number` and
  `git branch --merged origin/dev`), cross-check each branch with its PR, show the
  user the list of what will be deleted and what is kept, and delete only the ones
  proven merged. Keep any branch with an open PR or commits that exist nowhere else.
- **As an AI agent**: a proven-merged branch is deleted without further
  confirmation, as this rule asks. Everything else (unmerged, closed PR, no PR
  found, unpushed commits) is reported to the user and left alone. The agent still
  never merges a pull request.

## Don'ts

- Don't `git push` (including `--force`) to `main`, `staging`, or `dev`
  directly under any circumstance — always go through a PR.
- Don't open a PR from a feature/bugfix/refactor branch straight to
  `staging` or `main` — target `dev`.
- Don't open a PR from `dev` to `main` in a repo that has a `staging` branch.
- Don't assume `staging` exists without checking; a repo without it uses
  `dev -> main`.
- Don't leave a merged branch behind, local or remote, and don't delete a branch before its merge is proven (the PR state, or `git branch --merged`).
- Don't delete `main`, `staging` or `dev`, the branch you are on, or a branch with unmerged work or commits that exist nowhere else.
- Don't invent a hotfix flow beyond "it's the one exception allowed to
  bypass part of the normal flow" unless the user specifies one for this
  project.
