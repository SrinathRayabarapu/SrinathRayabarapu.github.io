# SrinathRayabarapu.github.io

Personal portfolio for **Srinath Rayabarapu** — Technical Architect / Staff-level engineer.

**Live:** [https://srinathrayabarapu.github.io](https://srinathrayabarapu.github.io)

## Purpose

Recruiter-facing single source of truth: positioning, impact metrics, case studies, experience, curated open work, and CV download. Dual CTA — full-time Staff+/Principal/Architect preferred; open to senior contract / independent consultant engagements.

## Stack

- Static HTML / CSS / vanilla JS (zero build step)
- Content in `content/*.json`
- Hosted on GitHub Pages from `main` / root
- **Themes** (user-switchable, persisted in `localStorage`): Ink Copper · Midnight Navy · Executive Light · Graphite Teal · Swiss Studio
- **Versioning:** `content/version.json` + Git tags / GitHub Releases — see [`DEPLOYMENT.md`](DEPLOYMENT.md)

## Local preview

JSON is loaded via `fetch`, so open through a static server (not `file://`):

```bash
cd SrinathRayabarapu.github.io
python3 -m http.server 8080
# → http://localhost:8080
```

## Update content

| File | What to edit |
|------|----------------|
| `content/profile.json` | Hero, impact, experience, skills, contact, “now” |
| `content/cases.json` | Case-study copy (then regenerate case HTML if structure changes) |
| `content/repos.json` | Curated public repositories (fallback if GitHub API unavailable) |
| `assets/Srinath_Rayabarapu_Technical_Architect.pdf` | CV download |

Case detail pages live under `cases/*.html`. After editing `cases.json` substantially, regenerate pages with the same structure or edit HTML directly.

## Source of truth

Narrative and metrics are aligned with the Architect V2 résumé in the private `interview-crafter` prep repo. Do not publish private offer / salary / negotiation material here.

## License

Content © Srinath Rayabarapu. Site code may be reused with attribution.
