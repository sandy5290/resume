(function () {
  const baseData = window.resumeData;

  function linkText(link) {
    return link.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }

  function getVariant(id) {
    return baseData.roleVariants?.find((variant) => variant.id === id);
  }

  const formats = [
    { id: "ats", label: "ATS / Plain" },
    { id: "modern", label: "Modern" },
    { id: "executive", label: "Executive" },
  ];

  function roleOptions() {
    return [{ id: "default", label: "General Resume" }, ...(baseData.roleVariants || [])];
  }

  function pdfBaseName(format, role, contact) {
    const rolePart = role && role !== "default" ? `-${role}` : "";
    const contactPart = contact === "private" ? "-private" : "";
    return `sandeep-patil-resume-${format}${rolePart}${contactPart}`;
  }

  function printableUrl(format, role, contact, autoprint) {
    const params = new URLSearchParams();
    params.set("format", format);
    params.set("contact", contact);
    if (role && role !== "default") params.set("role", role);
    if (autoprint) params.set("print", "1");
    const page = contact === "private" ? "private-preview.html" : "preview.html";
    return `formats/${page}?${params.toString()}`;
  }

  function getResumeData(variantId) {
    const variant = getVariant(variantId);
    const privateData = window.resumePrivateData || {};
    if (!variant) return { ...baseData, ...privateData };

    return {
      ...baseData,
      ...privateData,
      activeVariant: variant,
      title: variant.title || baseData.title,
      summary: variant.summary || baseData.summary,
      skills: variant.skills || baseData.skills,
    };
  }

  function contactBlock(resume, options = {}) {
    const selectedLabels = options.labels || ["LinkedIn", "GitHub"];
    const links = resume.links
      .filter((link) => selectedLabels.includes(link.label))
      .map((link) => `<a href="${link.url}" target="_blank" rel="noreferrer">${link.label}</a>`)
      .join("");
    const privateAvailable = Boolean(resume.phone);
    const phone =
      options.privateContact && privateAvailable
        ? `<span>${resume.phone}</span>`
        : `<span class="public-note">${resume.publicContactNote}</span>`;

    return `
      <div class="contact-list">
        <span>${resume.location}</span>
        ${phone}
        ${links}
      </div>
    `;
  }

  function section(title, content) {
    return `<section class="resume-section"><h2>${title}</h2>${content}</section>`;
  }

  function lastUpdated(resume) {
    return `<div class="last-updated">Last updated: ${resume.lastUpdated}</div>`;
  }

  // A role either has one focus + highlights, or several `sections` (projects within the role).
  function itemSections(item) {
    return item.sections || [{ focus: item.focus, highlights: item.highlights }];
  }

  function sectionBlocks(item, focusClass) {
    return itemSections(item)
      .map(
        (s) => `
          <div class="exp-section">
            ${s.focus ? `<div class="${focusClass}">${s.focus}</div>` : ""}
            <ul>${s.highlights.map((point) => `<li>${point}</li>`).join("")}</ul>
          </div>
        `
      )
      .join("");
  }

  function experienceItem(item) {
    return `
      <article class="timeline-item${item.sections ? " has-sections" : ""}">
        <div class="item-head">
          <div>
            <h3>${item.role} - ${item.company}</h3>
            <div class="meta">${item.location}</div>
          </div>
          <div class="period">${item.period}</div>
        </div>
        ${sectionBlocks(item, "focus")}
      </article>
    `;
  }

  function simpleItem(item) {
    return `
      <article class="timeline-item">
        <div class="item-head">
          <div>
            <h3>${item.degree || item.name}</h3>
            <div class="meta">${item.school || item.provider}${item.location ? ` - ${item.location}` : ""}</div>
          </div>
          <div class="period">${item.period}</div>
        </div>
      </article>
    `;
  }

  function projectItem(project) {
    const bullets = project.highlights.map((point) => `<li>${point}</li>`).join("");
    return `
      <article class="project-item">
        <h3><a href="${project.url}" target="_blank" rel="noreferrer">${project.name}</a></h3>
        <p>${project.summary}</p>
        <ul>${bullets}</ul>
      </article>
    `;
  }

  // ---- Modern (refined) template helpers ----

  const ICONS = {
    profile:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    work:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    education:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1 2 3 6 3s6-2 6-3v-5"/></svg>',
    courses:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12"/></svg>',
    projects:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15 8.5 22 9.3 17 14 18.2 21 12 17.6 5.8 21 7 14 2 9.3 9 8.5 12 2"/></svg>',
  };

  function refinedSection(icon, title, content) {
    return `
      <section class="refined-section">
        <h2 class="refined-section-title">${ICONS[icon] || ""}<span>${title}</span></h2>
        ${content}
      </section>
    `;
  }

  function refinedJob(item) {
    return `
      <article class="refined-job${item.sections ? " has-sections" : ""}">
        <div class="refined-job-title">${item.role} at ${item.company}, ${item.location}</div>
        <div class="refined-date">${item.period}</div>
        ${sectionBlocks(item, "refined-focus")}
      </article>
    `;
  }

  function refinedEntry(item) {
    return `
      <article class="refined-entry">
        <div class="refined-entry-title">${item.degree || item.name}${item.school ? `, ${item.school}` : ""}${item.provider ? `, ${item.provider}` : ""}${item.location ? `, ${item.location}` : ""}</div>
        <div class="refined-date">${item.period}</div>
      </article>
    `;
  }

  function refinedProject(project) {
    const bullets = project.highlights.map((point) => `<li>${point}</li>`).join("");
    return `
      <article class="refined-job">
        <div class="refined-job-title"><a href="${project.url}" target="_blank" rel="noreferrer">${project.name}</a></div>
        ${project.summary ? `<div class="refined-focus">${project.summary}</div>` : ""}
        <ul>${bullets}</ul>
      </article>
    `;
  }

  function barRow(item) {
    const level = Math.max(0, Math.min(100, item.level ?? 90));
    return `
      <div class="bar-item">
        <span class="bar-label">${item.name}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${level}%"></span></span>
      </div>
    `;
  }

  function renderResume(target, template, options = {}) {
    const resume = getResumeData(options.variantId);
    const privateContact = options.privateContact ?? false;
    const skills = resume.skills.map((skill) => `<span class="chip">${skill}</span>`).join("");
    const languages = resume.languages.map((language) => `<span class="chip">${language}</span>`).join("");
    const experience = resume.experience.map(experienceItem).join("");
    const education = resume.education.map(simpleItem).join("");
    const courses = resume.courses.map(simpleItem).join("");
    const projects = resume.projects.map(projectItem).join("");
    const links = resume.links
      .map((link) => `<li><a href="${link.url}" target="_blank" rel="noreferrer">${link.label}: ${linkText(link)}</a></li>`)
      .join("");

    target.className = `resume-document template-${template}`;

    const header = `
      <header class="resume-header">
        <div>
          <h1>${resume.name}</h1>
          <div class="title">${resume.title}</div>
          ${lastUpdated(resume)}
        </div>
        ${contactBlock(resume, { privateContact })}
      </header>
    `;

    const projectsSection = section("Featured Projects", `<div class="projects">${projects}</div>`);
    const core = `
      ${section("Profile", `<p class="summary">${resume.summary}</p>`)}
      ${section("Skills", `<div class="chips">${skills}</div>`)}
      ${section("Experience", `<div class="timeline">${experience}</div>`)}
      <div class="two-column">
        ${section("Education", `<div class="timeline">${education}</div>`)}
        ${section("Courses", `<div class="timeline">${courses}</div>`)}
      </div>
      ${projectsSection}
      <div class="two-column">
        ${section("Languages", `<div class="chips">${languages}</div>`)}
        ${section("Profiles", `<ul>${links}</ul>`)}
      </div>
    `;

    if (template === "modern") {
      const refinedExperience = resume.experience.map(refinedJob).join("");
      const refinedEducation = resume.education.map(refinedEntry).join("");
      const refinedCourses = resume.courses.map(refinedEntry).join("");
      const refinedProjects = resume.projects.map(refinedProject).join("");

      const skillBars = (resume.skillBars || resume.skills.map((s) => ({ name: s, level: 90 })))
        .map(barRow)
        .join("");
      const languageBars = (resume.languageBars || resume.languages.map((l) => ({ name: l, level: 100 })))
        .map(barRow)
        .join("");

      const platforms = (resume.platforms || []).map((name) => `<div class="refined-platform">${name}</div>`).join("");

      const privateAvailable = Boolean(resume.phone);
      const detailLines = [`<div>${resume.location}</div>`];
      if (privateContact && privateAvailable) detailLines.push(`<div>${resume.phone}</div>`);
      if (resume.email) {
        detailLines.push(`<div><a href="mailto:${resume.email}">${resume.email}</a></div>`);
      } else if (!(privateContact && privateAvailable)) {
        detailLines.push(`<div class="refined-muted">${resume.publicContactNote}</div>`);
      }
      const linkList = resume.links
        .map((link) => `<div><a href="${link.url}" target="_blank" rel="noreferrer">${link.label}</a></div>`)
        .join("");

      target.innerHTML = `
        <div class="refined-main">
          <header class="refined-header">
            <h1>${resume.name}</h1>
            <div class="refined-subtitle">${resume.title}</div>
            ${lastUpdated(resume)}
          </header>
          ${refinedSection("profile", "Profile", `<p class="refined-summary">${resume.summary}</p>`)}
          ${refinedSection("work", "Employment History", refinedExperience)}
          ${refinedSection("education", "Education", refinedEducation)}
          ${refinedSection("courses", "Courses", refinedCourses)}
          ${refinedSection("projects", "Featured Projects", refinedProjects)}
        </div>
        <aside class="refined-sidebar">
          <section class="refined-side-block">
            <h3>Details</h3>
            <div class="refined-details">${detailLines.join("")}</div>
          </section>
          <section class="refined-side-block">
            <h3>Links</h3>
            <div class="refined-details">${linkList}</div>
          </section>
          <section class="refined-side-block">
            <h3>Skills</h3>
            ${skillBars}
          </section>
          ${platforms ? `<section class="refined-side-block"><h3>Cloud & Data Platforms</h3>${platforms}</section>` : ""}
          <section class="refined-side-block">
            <h3>Languages</h3>
            ${languageBars}
          </section>
        </aside>
      `;
      return;
    }

    if (template === "executive") {
      target.innerHTML = `
        <header class="executive-header">
          <div>
            <h1>${resume.name}</h1>
            <div class="title">${resume.title}</div>
            ${lastUpdated(resume)}
          </div>
          ${contactBlock(resume, { privateContact })}
        </header>
        <div class="executive-strip">
          ${(resume.executiveHighlights || ["AI Search", "Machine Learning", "Data Products", "Automation"]).map((h) => `<span>${h}</span>`).join("")}
        </div>
        ${section("Executive Profile", `<p class="summary">${resume.summary}</p>`)}
        ${section("Leadership Experience", `<div class="timeline">${experience}</div>`)}
        <div class="two-column">
          ${section("Core Skills", `<div class="chips">${skills}</div>`)}
          ${section("Education & Learning", `<div class="timeline">${education}${courses}</div>`)}
        </div>
        ${projectsSection}
        ${section("Profiles", `<ul>${links}</ul>`)}
      `;
      return;
    }

    target.innerHTML = `${header}${core}`;
  }

  function renderHome() {
    const root = document.querySelector("[data-resume-home]");
    if (!root) return;
    const privateAvailable = Boolean(window.resumePrivateData?.phone);

    root.innerHTML = `
      <div class="site-shell">
        <nav class="topbar">
          <div class="brand">
            <strong>${baseData.name}</strong>
            <span>${baseData.title}</span>
          </div>
        </nav>
        <main>
          <section class="hero">
            <div class="hero-inner">
              <div>
                <h1>${baseData.name}</h1>
                <p>${baseData.summary}</p>
                <div class="hero-meta">Last updated: ${baseData.lastUpdated}</div>
              </div>
              <aside class="quick-panel builder-panel">
                <h2>Build resume</h2>
                <label>
                  <span>Role target</span>
                  <select data-builder-role>
                    ${roleOptions().map((role) => `<option value="${role.id}">${role.label}</option>`).join("")}
                  </select>
                </label>
                <label>
                  <span>Format</span>
                  <select data-builder-format>
                    ${formats.map((format) => `<option value="${format.id}" ${format.id === "modern" ? "selected" : ""}>${format.label}</option>`).join("")}
                  </select>
                </label>
                <fieldset>
                  <legend>Contact details</legend>
                  <label><input type="radio" name="contact-mode" value="public" checked /> Public</label>
                  ${
                    privateAvailable
                      ? `<label><input type="radio" name="contact-mode" value="private" /> Private</label>`
                      : `<label class="disabled-option"><input type="radio" name="contact-mode" value="private" disabled /> Private local only</label>`
                  }
                </fieldset>
                <div class="download-grid">
                  <a class="button primary" data-builder-download target="_blank" rel="noopener" href="formats/preview.html?format=modern&contact=public&print=1">Download PDF</a>
                  <a class="button" data-builder-open target="_blank" rel="noopener" href="formats/preview.html?format=modern&contact=public">Open printable view</a>
                </div>
                <p class="builder-hint">Download opens a print view and the Save dialog — choose <strong>Save as PDF</strong>. For a clean result, set Margins to <strong>Default</strong>, turn on <strong>Background graphics</strong>, and turn off <strong>Headers and footers</strong>.</p>
              </aside>
            </div>
          </section>
          <section class="resume-preview">
            <div class="resume-card">
              <div data-resume-preview></div>
            </div>
          </section>
        </main>
      </div>
    `;

    const preview = document.querySelector("[data-resume-preview]");
    const formatSelect = document.querySelector("[data-builder-format]");
    const roleSelect = document.querySelector("[data-builder-role]");
    const downloadLink = document.querySelector("[data-builder-download]");
    const openLink = document.querySelector("[data-builder-open]");

    function selectedContact() {
      return document.querySelector("input[name='contact-mode']:checked")?.value || "public";
    }

    function updateBuilder() {
      const format = formatSelect.value;
      const role = roleSelect.value;
      const contact = selectedContact();
      renderResume(preview, format, {
        privateContact: contact === "private",
        variantId: role === "default" ? undefined : role,
      });
      downloadLink.href = printableUrl(format, role, contact, true);
      openLink.href = printableUrl(format, role, contact, false);
    }

    formatSelect.addEventListener("change", updateBuilder);
    roleSelect.addEventListener("change", updateBuilder);
    document.querySelectorAll("input[name='contact-mode']").forEach((input) => {
      input.addEventListener("change", updateBuilder);
    });
    updateBuilder();
  }

  function renderFormatPage() {
    const root = document.querySelector("[data-resume-format]");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const template = params.get("format") || root.dataset.resumeFormat || "modern";
    const contact = params.get("contact") || root.dataset.contact || "public";
    const variantId = params.get("role") || root.dataset.resumeVariant;
    const role = variantId || "default";
    renderResume(root, template, {
      privateContact: contact === "private",
      variantId,
    });

    // The print/PDF filename defaults to document.title in most browsers.
    document.title = pdfBaseName(template, role, contact);

    if (params.get("print") === "1") {
      // Wait for layout/fonts to settle, then open the save dialog.
      window.addEventListener("load", () => {
        setTimeout(() => window.print(), 350);
      });
    }
  }

  window.resumeRenderer = { renderResume };
  renderHome();
  renderFormatPage();
})();
