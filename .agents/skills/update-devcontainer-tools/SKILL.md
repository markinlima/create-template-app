---

name: update-devcontainer-tools
description: Check and update the versions of the local Dev Container features (Bun, Trivy, Phase CLI, Android SDK) against the latest stable release. Updates the dev container, and asks before updating the production pins so the change lands in the next release. Use when asked to check, update or bump the dev container tools.
---

# Update the Dev Container tools

The local features in `.devcontainer/features/` install tools for local
development. Some of them are also pinned for production (the release and the
CI). Dependabot does not watch them, because it only follows features referenced
from `ghcr.io`. This skill does that check.

Read [.devcontainer/AGENTS.md](../../../.devcontainer/AGENTS.md) before changing
anything in `.devcontainer/`.

## Scope

| Feature               | Dev pin                                                                                                  | Production pin                                                                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun`                 | `features/bun/devcontainer-feature.json` (default) and `devcontainer.json`                               | `packageManager` in the root and in the web packages' `package.json`; `ARG BUN_VERSION` in `apps/web/Dockerfile` and `apps/backend/Dockerfile` |
| `phase`               | `features/phase/devcontainer-feature.json` (default) and `devcontainer.json`                             | `PHASE_VERSION` and `PHASE_SHA256` in `.github/scripts/constants/phase-cli.ts`                                                                 |
| `trivy`               | `features/trivy/devcontainer-feature.json` (default) and `devcontainer.json`                             | none found in the repo: dev only                                                                                                               |
| `install-android-sdk` | the option defaults in its `devcontainer-feature.json` and the `devcontainer.json` entry (commented out) | none found in the repo: dev only                                                                                                               |
| `ffmpeg`              | none: it has no version, apt installs the package of the base image                                      | none. Not updated by this skill                                                                                                                |

If a new feature is added, or a production pin moves, update this table in the
same change.

## Steps

1. **Inventory.** For each feature, read the default of its
   `devcontainer-feature.json`, the value set in `devcontainer.json` (an explicit
   value there wins over the default) and any pin in its `install.sh`. Read the
   production pins in the table above. Report any drift between the two.

2. **Find the latest stable release.** Use the release source of each tool:
   - Bun and Trivy: `gh api repos/<owner>/<repo>/releases/latest` (`oven-sh/bun`,
     `aquasecurity/trivy`). Skip pre-releases and drafts.
   - Phase CLI: the release source the feature's `install.sh` downloads from.
   - Android SDK: the versions of `platforms`, `build-tools`, `ndk` and `cmake`
     that the SDK repository publishes. Check them before changing a default.

   Read the release notes for the versions that are skipped. Note any breaking
   change, a removed flag or a new requirement.

3. **Report a table** with, for each tool: the current dev version, the latest
   dev version, the current production version (if any), the latest version, and
   the action needed. Mark the production column as "none" for tools that have
   no production pin. Then stop and ask the user which tools to update in dev.

4. **Update the dev container.** Only after the user confirms:
   - change the default in each feature's `devcontainer-feature.json` and the
     value in `devcontainer.json`;
   - change any version pinned in the feature's `install.sh` (Trivy's checksums
     or the Android SDK's packages, if they are there);
   - bump `containerVersion` in `devcontainer.json`, since a feature changed
     (see [the Dev Container rules](../../../.devcontainer/AGENTS.md));
   - validate it: `devcontainer up --workspace-folder . --remove-existing-container`,
     then run the tool's version command inside the container. If the
     `devcontainer` CLI is not installed, stop and ask the user to install it
     (`npm install -g @devcontainers/cli`). Do not use an IDE build instead.

5. **Ask about production, separately.** For each tool with a production pin that
   has a newer version, ask whether to update it too. Explain that the change only
   reaches production in the next release. If the answer is yes:
   - update the production pins in the table above (for Phase, also
     `PHASE_SHA256`);
   - do not create a release or a tag. Releases follow
     [releases.md](../../rules/git/releases.md) and only happen when the user asks
     for one.

6. **Commit only with approval.** Use the `commit` skill. Dev and production
   changes can go in one commit or in separate ones, as the user prefers.

## Rules

- Never guess a version, a download URL or a checksum. Use the value the release
  publishes. If there is no published checksum, stop and say so.
- For Phase, the production `PHASE_SHA256` must match the Linux amd64 binary of
  the new version. Compute it from the downloaded binary and compare it with the
  published checksum before writing it.
- Do not update `ffmpeg` by this skill. Changing it needs a decision (see
  `ffmpeg` in the scope table).
- Never read `.env` files or tokens to do this check (see
  [sensitive-files](../../rules/ai/sensitive-files.md)).
- Never start a release, or move a tag, from this skill.
