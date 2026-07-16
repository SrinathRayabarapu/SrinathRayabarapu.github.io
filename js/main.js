(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const THEMES = [
    "ink-copper",
    "midnight-navy",
    "executive-light",
    "graphite-teal",
    "swiss-studio",
  ];
  const THEME_KEY = "sr-portfolio-theme";

  function applyTheme(theme) {
    const next = THEMES.includes(theme) ? theme : "midnight-navy";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private mode */
    }
    const select = $("#theme-select");
    if (select) select.value = next;
  }

  function initThemeSwitcher() {
    const select = $("#theme-select");
    if (!select) return;
    let current = "midnight-navy";
    try {
      current = localStorage.getItem(THEME_KEY) || "midnight-navy";
    } catch {
      current = document.documentElement.getAttribute("data-theme") || "midnight-navy";
    }
    applyTheme(current);
    select.addEventListener("change", () => applyTheme(select.value));
  }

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

  function setText(id, value) {
    const node = $(id.startsWith("#") ? id : `#${id}`);
    if (node && value != null && value !== "") node.textContent = value;
  }

  function renderWelcome(welcome) {
    if (!welcome) return;
    setText("welcome-eyebrow", welcome.eyebrow);
    setText("welcome-text", welcome.text);
  }

  function renderSections(sections) {
    if (!sections) return;
    const map = {
      hero: ["hero-section-label"],
      impact: ["impact-label", "impact-title", "impact-lead"],
      cases: ["cases-label", "cases-title", "cases-lead"],
      engagements: ["engagements-label", "engagements-title", "engagements-lead"],
      experience: ["experience-label", "experience-title", "experience-lead"],
      capabilities: ["capabilities-label", "capabilities-title", "capabilities-lead"],
      work: ["work-label", "work-title", "work-lead"],
      now: ["now-label", "now-title", "now-lead"],
      contact: ["contact-label", "contact-title", "availability-text"],
    };
    Object.entries(map).forEach(([key, ids]) => {
      const s = sections[key];
      if (!s) return;
      if (ids[0] && s.label) setText(ids[0], s.label);
      if (ids[1] && s.title) setText(ids[1], s.title);
      if (ids[2] && s.lead) {
        const leadEl = $(`#${ids[2]}`);
        if (!leadEl) return;
        if (key === "work") {
          const href =
            ($("#contact-github") && $("#contact-github").href) ||
            "https://github.com/SrinathRayabarapu";
          const base = s.lead.replace(/\s*Full profile on GitHub\.?$/i, "").trim();
          leadEl.replaceChildren(
            document.createTextNode(`${base} Full profile on `),
            el("a", { href, target: "_blank", rel: "noopener noreferrer", text: "GitHub" }),
            document.createTextNode(".")
          );
        } else {
          leadEl.textContent = s.lead;
        }
      }
    });
  }

  function renderWhyMe(whyMe) {
    const wrap = $("#why-me");
    const list = $("#why-me-list");
    const title = $("#why-me-title");
    if (!wrap || !list || !whyMe?.items?.length) return;
    if (title && whyMe.title) title.textContent = whyMe.title;
    list.replaceChildren(
      ...whyMe.items.map((item) => el("li", { text: item }))
    );
    wrap.hidden = false;
  }

  function renderHero(profile) {
    $("#hero-name").textContent = profile.name;
    $("#hero-role").textContent = profile.title;
    $("#hero-tagline").textContent = profile.tagline;
    const kicker = $("#hero-kicker");
    if (kicker && profile.kicker) kicker.textContent = profile.kicker;
    const tz = profile.availability.timezone ? ` · ${profile.availability.timezone}` : "";
    const metaRaw = `${profile.location} · ${profile.availability.arrangements}${tz}`;
    $("#hero-meta").textContent = metaRaw
      .split(" · ")
      .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : part))
      .join(" · ");
    const cvBtn = $("#hero-cv");
    if (cvBtn) {
      cvBtn.href = profile.resumePdf;
      cvBtn.target = "_blank";
      cvBtn.rel = "noopener noreferrer";
    }
    const heroLinkedin = $("#hero-linkedin");
    if (heroLinkedin && profile.contact?.linkedin) {
      heroLinkedin.href = profile.contact.linkedin;
      heroLinkedin.target = "_blank";
      heroLinkedin.rel = "noopener noreferrer";
    }
    const photoWrap = $("#hero-photo");
    const photoImg = $("#hero-photo-img");
    if (photoWrap && photoImg && profile.photo) {
      photoImg.src = profile.photo;
      photoImg.alt = `Portrait of ${profile.name}`;
      photoImg.onerror = () => {
        photoWrap.hidden = true;
      };
      photoImg.onload = () => {
        photoWrap.hidden = false;
        applyOpenToWork(profile, photoWrap);
      };
    }
    applyOpenToWork(profile, photoWrap);
  }

  function calendarBookingHref(profile) {
    const booking = profile.calendarBooking;
    if (!booking?.enabled) return null;
    const url = (booking.url || "").trim();
    if (url && !/^REPLACE/i.test(url)) return url;
    const email = profile.contact?.email;
    if (!email) return null;
    const subject = encodeURIComponent("Book a conversation — architecture / engagement");
    const body = encodeURIComponent(
      "Hi Srinath,\n\nI would like to book time to discuss a potential role or engagement.\n\nContext:\n- \n\nPreferred times (IST / my timezone):\n- \n\nThanks,"
    );
    return `mailto:${email}?subject=${subject}&body=${body}`;
  }

  function isLiveCalendarUrl(url) {
    return Boolean(url && url.trim() && !/^REPLACE/i.test(url.trim()));
  }

  function renderCalendarBooking(profile) {
    const booking = profile.calendarBooking;
    const enabled = booking?.enabled === true;
    const label = booking?.label || "Book a conversation";
    const href = calendarBookingHref(profile);
    const live = isLiveCalendarUrl(booking?.url);
    const contactBook = $("#contact-book");
    const note = $("#booking-note");
    const embed = $("#calendar-embed");
    const iframe = $("#calendar-iframe");

    [contactBook].forEach((btn) => {
      if (!btn) return;
      if (!enabled || !href) {
        btn.hidden = true;
        return;
      }
      btn.hidden = false;
      btn.textContent = label;
      btn.href = href;
      if (live) {
        btn.target = "_blank";
        btn.rel = "noopener noreferrer";
        btn.removeAttribute("title");
      } else {
        btn.removeAttribute("target");
        btn.removeAttribute("rel");
        btn.title = "Calendar link not set yet — opens email to request a slot";
      }
    });

    if (note) {
      if (enabled && booking?.note) {
        note.hidden = false;
        note.textContent = live
          ? booking.note
          : "Prefer a live slot? Use Book a conversation—it opens email with a short booking request for now. Once my public Google Calendar schedule is linked, you can pick a time directly here.";
      } else {
        note.hidden = true;
      }
    }

    if (embed && iframe) {
      if (enabled && booking?.embed && live) {
        const src = booking.url.includes("?")
          ? `${booking.url}${booking.url.includes("gv=") ? "" : "&gv=true"}`
          : `${booking.url}?gv=true`;
        iframe.src = src;
        embed.hidden = false;
      } else {
        iframe.removeAttribute("src");
        embed.hidden = true;
      }
    }
  }

  function applyOpenToWork(profile, photoWrap) {
    const otw = profile.openToWork;
    const enabled = otw?.enabled === true;
    const label = otw?.label || "Open to work";
    const badge = $("#open-to-work-badge");
    const badgeText = $("#open-to-work-badge-text");
    const photoVisible = photoWrap && !photoWrap.hidden;

    if (badge) {
      badge.hidden = !enabled || !photoVisible;
      if (badgeText) badgeText.textContent = label;
      if (enabled && otw?.detail) badge.title = otw.detail;
    }
    if (photoWrap) {
      photoWrap.classList.toggle("is-open-to-work", enabled && photoVisible);
    }
  }

  function initBrandHome() {
    const brand = document.querySelector('a.brand[href="#top"]');
    if (!brand) return;

    const goHome = ({ smooth = true } = {}) => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: 0,
        behavior: smooth && !reduce ? "smooth" : "auto",
      });
      history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      $(".site-header")?.classList.remove("is-hidden");
      $(".mobile-contact")?.classList.remove("is-visible");
    };

    brand.addEventListener("click", (e) => {
      e.preventDefault();
      goHome({ smooth: true });
    });

    if (window.location.hash === "#top") {
      goHome({ smooth: false });
    }
  }

  function initMobileChrome() {
    const header = $(".site-header");
    const fab = $(".mobile-contact");
    const contact = $("#contact");
    if (!header || !fab) return;

    const mq = window.matchMedia("(max-width: 719px)");
    let lastY = window.scrollY;
    let ticking = false;

    const isAtContact = () => {
      if (!contact) return false;
      const rect = contact.getBoundingClientRect();
      return rect.top < window.innerHeight * 0.75;
    };

    const apply = () => {
      ticking = false;
      if (!mq.matches) {
        header.classList.remove("is-hidden");
        fab.classList.remove("is-visible");
        return;
      }

      const y = window.scrollY;
      const headerH = header.offsetHeight || 96;
      const scrollingDown = y > lastY + 2;
      const scrollingUp = y < lastY - 2;
      const atContact = isAtContact();

      if (y <= headerH * 0.35) {
        header.classList.remove("is-hidden");
        fab.classList.remove("is-visible");
      } else if (atContact) {
        fab.classList.remove("is-visible");
        if (scrollingDown) header.classList.add("is-hidden");
        else if (scrollingUp) header.classList.remove("is-hidden");
      } else if (scrollingDown) {
        header.classList.add("is-hidden");
        fab.classList.add("is-visible");
      } else if (scrollingUp) {
        header.classList.remove("is-hidden");
        fab.classList.remove("is-visible");
      }

      lastY = y;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(apply);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", apply);
    apply();
  }

  function renderEngagements(engagements) {
    const grid = $("#engage-grid");
    if (!grid || !engagements) return;
    grid.replaceChildren(
      ...engagements.map((item) =>
        el("article", { className: "engage-card reveal" }, [
          el("h3", { text: item.title }),
          el("p", { text: item.detail }),
        ])
      )
    );
  }

  function renderContact(profile) {
    const email = $("#contact-email");
    const linkedin = $("#contact-linkedin");
    const linkedinBtn = $("#contact-linkedin-btn");
    const github = $("#contact-github");
    const cv = $("#cv-download");
    if (email) {
      email.href = `mailto:${profile.contact.email}`;
      email.textContent = profile.contact.email;
      email.removeAttribute("target");
      email.removeAttribute("rel");
    }
    const emailBtn = $("#contact-email-btn");
    if (emailBtn) {
      emailBtn.href = `mailto:${profile.contact.email}`;
      emailBtn.removeAttribute("target");
      emailBtn.removeAttribute("rel");
    }
    if (linkedin) {
      linkedin.href = profile.contact.linkedin;
      linkedin.textContent = profile.contact.linkedin.replace(/^https?:\/\//, "");
      linkedin.target = "_blank";
      linkedin.rel = "noopener noreferrer";
    }
    if (linkedinBtn) {
      linkedinBtn.href = profile.contact.linkedin;
      linkedinBtn.target = "_blank";
      linkedinBtn.rel = "noopener noreferrer";
    }
    if (github) {
      github.href = profile.contact.github;
      github.target = "_blank";
      github.rel = "noopener noreferrer";
    }
    if (cv) {
      cv.href = profile.resumePdf;
      cv.target = "_blank";
      cv.rel = "noopener noreferrer";
    }
    const avail = $("#availability-text");
    if (avail) {
      if (profile.sections?.contact?.lead) {
        avail.textContent = profile.sections.contact.lead;
      } else {
        const tz = profile.availability.timezone ? ` ${profile.availability.timezone}.` : "";
        avail.textContent = `${profile.availability.primary}. ${profile.availability.secondary}. ${profile.availability.arrangements}.${tz}`;
      }
    }
    const modes = $("#availability-modes");
    if (modes) {
      const list = profile.availability?.modes;
      if (list?.length) {
        modes.replaceChildren(...list.map((item) => el("li", { text: item })));
        modes.hidden = false;
      } else {
        modes.replaceChildren();
        modes.hidden = true;
      }
    }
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
    initThemeSwitcher();
    initBrandHome();
    initMobileChrome();

    const heroInner = $(".hero-inner");
    if (heroInner) heroInner.classList.add("is-visible");

    try {
      const [profile, cases, repos, version] = await Promise.all([
        loadJSON("content/profile.json"),
        loadJSON("content/cases.json"),
        loadJSON("content/repos.json"),
        loadJSON("content/version.json").catch(() => ({ version: "2.0.0" })),
      ]);

      renderWelcome(profile.welcome);
      renderSections(profile.sections);
      renderWhyMe(profile.whyMe);
      renderHero(profile);
      renderImpact(profile.impact);
      renderCases(cases);
      renderEngagements(profile.engagements);
      renderExperience(profile.experience);
      renderCapabilities(profile.capabilities);
      renderNow(profile.now);
      renderContact(profile);
      renderCalendarBooking(profile);
      await enrichRepos(repos);
      document.title = `${profile.name} — ${profile.title}`;
      const verEl = $("#site-version");
      if (verEl && version.version) {
        verEl.textContent = `v${version.version}`;
        verEl.title = version.notes || "";
      }
      const thanks = $("#footer-thanks");
      if (thanks && profile.footerThanks) thanks.textContent = profile.footerThanks;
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
