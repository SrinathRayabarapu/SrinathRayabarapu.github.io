(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  async function loadJSON(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json();
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === "className") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key === "html") node.innerHTML = value;
      else if (key.startsWith("on") && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (value != null) node.setAttribute(key, value);
    });
    children.forEach((child) => {
      if (child == null) return;
      node.append(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function renderImpact(impact) {
    const grid = $("#impact-grid");
    if (!grid) return;
    grid.replaceChildren(
      ...impact.map((item) =>
        el("div", { className: "impact-item" }, [
          el("p", { className: "impact-value", text: item.value }),
          el("p", { className: "impact-label", text: item.label }),
        ])
      )
    );
  }

  function renderCases(cases) {
    const grid = $("#case-grid");
    if (!grid) return;
    grid.replaceChildren(
      ...cases.map((c) =>
        el("a", { className: "case-card reveal", href: `cases/${c.id}.html` }, [
          el("p", { className: "case-meta", text: `${c.company} · ${c.period}` }),
          el("h3", { text: c.title }),
          el("p", { text: c.summary }),
          el("span", { className: "case-link", text: "Read case study →" }),
        ])
      )
    );
  }

  function renderExperience(experience) {
    const root = $("#timeline");
    if (!root) return;
    const items = [];
    experience.forEach((company) => {
      company.roles.forEach((role) => {
        items.push(
          el("article", { className: "timeline-item reveal" }, [
            el("div", { className: "timeline-period", text: role.period }),
            el("div", {}, [
              el("h3", { className: "timeline-company", text: company.company }),
              el("p", { className: "timeline-role", text: role.title }),
              el(
                "ul",
                {},
                role.highlights.map((h) => el("li", { text: h }))
              ),
            ]),
          ])
        );
      });
    });
    root.replaceChildren(...items);
  }

  function renderCapabilities(capabilities) {
    const grid = $("#cap-grid");
    if (!grid) return;
    grid.replaceChildren(
      ...capabilities.map((group) =>
        el("div", { className: "cap-block reveal" }, [
          el("h3", { text: group.group }),
          el(
            "ul",
            { className: "chips" },
            group.items.map((item) => el("li", { text: item }))
          ),
        ])
      )
    );
  }

  function renderNow(now) {
    const list = $("#now-list");
    if (!list) return;
    list.replaceChildren(...now.map((item) => el("li", { className: "reveal", text: item })));
  }

  function renderContact(profile) {
    const email = $("#contact-email");
    const linkedin = $("#contact-linkedin");
    const github = $("#contact-github");
    const cv = $("#cv-download");
    if (email) {
      email.href = `mailto:${profile.contact.email}`;
      email.textContent = profile.contact.email;
    }
    if (linkedin) linkedin.href = profile.contact.linkedin;
    if (github) github.href = profile.contact.github;
    if (cv) cv.href = profile.resumePdf;
    const avail = $("#availability-text");
    if (avail) {
      avail.textContent = `${profile.availability.primary}. ${profile.availability.secondary}. ${profile.availability.arrangements}.`;
    }
  }

  function renderHero(profile) {
    $("#hero-name").textContent = profile.name;
    $("#hero-role").textContent = profile.title;
    $("#hero-tagline").textContent = profile.tagline;
    $("#hero-meta").textContent = `${profile.location} · ${profile.availability.arrangements}`;
    const cvBtn = $("#hero-cv");
    if (cvBtn) cvBtn.href = profile.resumePdf;
  }

  async function enrichRepos(fallbackRepos) {
    const grid = $("#repo-grid");
    if (!grid) return;

    const byName = Object.fromEntries(fallbackRepos.map((r) => [r.name, r]));

    try {
      const res = await fetch("https://api.github.com/users/SrinathRayabarapu/repos?per_page=100&sort=updated");
      if (res.ok) {
        const remote = await res.json();
        remote.forEach((repo) => {
          if (byName[repo.name]) {
            byName[repo.name] = {
              ...byName[repo.name],
              description: repo.description || byName[repo.name].description,
              stars: repo.stargazers_count,
              language: repo.language || byName[repo.name].language,
              url: repo.html_url,
            };
          }
        });
      }
    } catch {
      /* static fallback is enough */
    }

    const ordered = fallbackRepos.map((r) => byName[r.name]);
    grid.replaceChildren(
      ...ordered.map((repo) =>
        el("a", { className: "repo-card reveal", href: repo.url, target: "_blank", rel: "noopener noreferrer" }, [
          el("h3", { text: repo.name }),
          el("p", { text: repo.description }),
          el("div", { className: "repo-meta" }, [
            repo.language ? el("span", { text: repo.language }) : null,
            typeof repo.stars === "number" ? el("span", { text: `★ ${repo.stars}` }) : null,
            ...(repo.topics || []).slice(0, 3).map((t) => el("span", { text: t })),
          ]),
        ])
      )
    );
  }

  function observeReveals() {
    const nodes = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    nodes.forEach((n) => io.observe(n));
  }

  async function init() {
    const heroInner = $(".hero-inner");
    if (heroInner) heroInner.classList.add("is-visible");

    try {
      const [profile, cases, repos] = await Promise.all([
        loadJSON("content/profile.json"),
        loadJSON("content/cases.json"),
        loadJSON("content/repos.json"),
      ]);

      renderHero(profile);
      renderImpact(profile.impact);
      renderCases(cases);
      renderExperience(profile.experience);
      renderCapabilities(profile.capabilities);
      renderNow(profile.now);
      renderContact(profile);
      await enrichRepos(repos);
      document.title = `${profile.name} — ${profile.title}`;
    } catch (err) {
      console.error(err);
      const fail = $("#boot-error");
      if (fail) fail.hidden = false;
    }

    observeReveals();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
