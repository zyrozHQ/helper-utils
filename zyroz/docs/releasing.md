# HelperUtils — Releasing

Each release is built on its own branch and reaches `main` in one pull request. `main` holds released work only.

**Current release: `v0.0.1`.** It contains the whole v1 backlog: the 15 stories of the `helperutils-v1` epic in `zyroz/backlog/`.

## Branches

| Branch | Cut from | Pull request into | Merged with |
|---|---|---|---|
| `v0.0.1` (release branch) | `main` | `main`, once, when the release is ready | Merge commit |
| `feat/<topic>`, `fix/<topic>`, `chore/<topic>`, `docs/<topic>` | The current release branch | The current release branch | Squash |

- Never commit directly to `main` or to a release branch.
- `git.base_branch` in `zyroz/profile.yaml` names the current release branch, so Zyroz cuts each workflow's branch from it and opens the pull request against it.
- An urgent fix to a version that is already released isn't covered yet. Ask the owner before starting one.

## Build a story

1. Start the story with Zyroz (`start_backlog_item`). Its branch comes from the latest release branch.
2. Open the pull request against the release branch. Tick the story in `ROADMAP.md` in the same pull request.
3. Merge it once CI passes. The owner merges it by hand, or asks for auto-merge on that pull request. Agents never merge or turn on auto-merge without being asked.

## Release

Start only when every story in the release is done and CI passes on the release branch. The `Launch v1` story's last criterion, "The site is live on its host", is met after step 4, because the site deploys from `main`.

1. **Set the version** on a `chore/release-<version>` branch cut from the release branch, and merge its pull request into the release branch. The version is written without the `v`:

   ```bash
   npm pkg set version=0.0.1
   pnpm -r exec npm pkg set version=0.0.1
   pnpm install --lockfile-only
   ```

2. **Open the release pull request** from the release branch into `main`, titled `release: v0.0.1`. List the stories it contains.
3. **The owner reviews and merges it** with a merge commit, so `main` keeps each story's commit. Don't squash it.
4. **Wait for CI to pass on `main`.**
5. **Tag the merge commit on `main`.** The branch and the tag share a name, so delete the branch first and always push the tag by its full name. Ask the owner before deleting the branch.

   ```bash
   git switch main && git pull --ff-only
   git merge-base --is-ancestor refs/remotes/origin/v0.0.1 main && git push origin --delete refs/heads/v0.0.1
   git branch -d v0.0.1
   git tag -a v0.0.1 -m "HelperUtils v0.0.1"
   git push origin refs/tags/v0.0.1
   ```

   The second line deletes the branch only if everything on it is already in `main`. If it fails, stop.
6. **Publish the GitHub release** from the tag: `gh release create v0.0.1 --verify-tag --generate-notes`.

## Start the next release

1. Ask the owner for the next version and which stories it contains.
2. Cut the new release branch from `main` and push it: `git switch -c v0.0.2 main && git push -u origin refs/heads/v0.0.2`.
3. In the first pull request into it, set the new base branch with `update_profile` (`git.base_branch`) and update "Current release" at the top of this page.
