# Deployment & versioning

Static site on **GitHub Pages** from branch `main` / root. There is no CI build step — `git push` is the deploy.

## Version model

| Mechanism | Purpose |
|-----------|---------|
| `content/version.json` | Human-visible version on the site footer (`v1.1.0`) |
| **Git tags** (`v1.0.0`, `v1.1.0`, …) | Immutable snapshots of the tree |
| **GitHub Releases** | Named releases with notes; easiest rollback target |

SemVer for this site:

- **MAJOR** — IA / brand rewrite that you may want to abandon
- **MINOR** — new sections, themes, consultant content packs
- **PATCH** — copy fixes, CV PDF refresh, small CSS

## Cut a release (after a good ship)

```bash
cd ~/IdeaProjects/SrinathRayabarapu.github.io

# 1. Ensure main is clean and pushed
git status
git push origin main

# 2. Tag the commit (example)
git tag -a v1.1.0 -m "v1.1.0 — themes, engagements, versioning"

# 3. Push tag + create GitHub Release
git push origin v1.1.0
gh release create v1.1.0 --title "v1.1.0" --notes-file - <<'EOF'
### Changes
- Theme switcher (5 professional themes)
- Engagement models section
- Numeric 16 YoE copy sync
- Deployment / rollback docs
EOF
```

Or one-liner from current `main`:

```bash
gh release create v1.1.0 --generate-notes
```

## Rollback to a previous version

GitHub Pages always serves **`main`**. Rollback = reset `main` to an older tagged commit (or merge a revert).

### Preferred: hard reset `main` to a release tag (site-only repo)

```bash
git fetch --tags
git checkout main
git reset --hard v1.0.0    # or whichever release
git push --force origin main
```

Pages rebuilds in ~1 minute. Use force-push only on this portfolio repo — never on shared product repos without agreement.

### Safer alternative: revert commit(s)

```bash
git revert <bad-commit-sha> --no-edit
git push origin main
```

Keeps history linear; better if others also push to this repo.

### Browse old code without changing the live site

```bash
git checkout v1.0.0
# or: gh release view v1.0.0
```

## Local preview

```bash
python3 -m http.server 8080
# http://localhost:8080
```

## Checklist before tagging

1. [ ] Update `content/version.json` (`version`, `released`, `notes`)
2. [ ] Footer shows the new version locally
3. [ ] Smoke-test themes + case pages + CV download
4. [ ] Push `main`, then create tag + GitHub Release
