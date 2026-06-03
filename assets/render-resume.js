(function () {
  const baseData = window.resumeData;

  function linkText(link) {
    return link.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }

  function getVariant(id) {
    return baseData.roleVariants?.find((variant) => variant.id === id);
  }

  const formats = [
    { id: "ats", label: "ATS" },
    { id: "modern", label: "Modern" },
    { id: "executive", label: "Executive" },
    { id: "technical", label: "Technical" },
    { id: "minimal", label: "Minimal" },
    { id: "compact", label: "Compact" },
  ];

  function roleOptions() {
    return [{ id: "default", label: "General Resume" }, ...(baseData.roleVariants || [])];
  }

  function pdfFileName(format, role, contact) {
    const rolePart = role && role !== "default" ? `-${role}` : "";
    const contactPart = contact === "private" ? "-private" : "";
    return `sandeep-patil-resume-${format}${rolePart}${contactPart}.pdf`;
  }

  function printableUrl(format, role, contact) {
    const params = new URLSearchParams();
    params.set("format", format);
    params.set("contact", contact);
    if (role && role !== "default") params.set("role", role);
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

  function experienceItem(item) {
    const bullets = item.highlights.map((point) => `<li>${point}</li>`).join("");
    return `
      <article class="timeline-item">
        <div class="item-head">
          <div>
            <h3>${item.role} - ${item.company}</h3>
            <div class="meta">${item.location}</div>
            <div class="focus">${item.focus}</div>
          </div>
          <div class="period">${item.period}</div>
        </div>
        <ul>${bullets}</ul>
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
      target.innerHTML = `
        <aside class="modern-sidebar">
          <h1>${resume.name}</h1>
          <div class="title">${resume.title}</div>
          ${lastUpdated(resume)}
          ${contactBlock(resume, { privateContact })}
          ${section("Skills", `<div class="chips">${skills}</div>`)}
          ${section("Languages", `<div class="chips">${languages}</div>`)}
        </aside>
        <main class="modern-main">
          ${section("Profile", `<p class="summary">${resume.summary}</p>`)}
          ${section("Experience", `<div class="timeline">${experience}</div>`)}
          ${section("Education", `<div class="timeline">${education}</div>`)}
          ${section("Courses", `<div class="timeline">${courses}</div>`)}
          ${projectsSection}
          ${section("Profiles", `<ul>${links}</ul>`)}
        </main>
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

    if (template === "minimal") {
      target.innerHTML = `
        <header class="minimal-header">
          <h1>${resume.name}</h1>
          <div class="title">${resume.title}</div>
          ${lastUpdated(resume)}
          ${contactBlock(resume, { privateContact })}
        </header>
        ${section("Profile", `<p class="summary">${resume.summary}</p>`)}
        ${section("Experience", `<div class="timeline">${experience}</div>`)}
        ${section("Projects", `<div class="projects">${projects}</div>`)}
        ${section("Skills", `<p class="inline-list">${resume.skills.join(" / ")}</p>`)}
        <div class="two-column">
          ${section("Education", `<div class="timeline">${education}</div>`)}
          ${section("Profiles", `<ul>${links}</ul>`)}
        </div>
      `;
      return;
    }

    if (template === "technical") {
      target.innerHTML = `
        ${header}
        ${section("Technical Summary", `<p class="summary">${resume.summary}</p>`)}
        ${section("Technical Stack", `<div class="tech-stack">${skills}</div>`)}
        ${section("Selected Data & AI Work", `<div class="timeline">${experience}</div>`)}
        <div class="two-column">
          ${section("Education", `<div class="timeline">${education}</div>`)}
          ${section("Courses & Profiles", `<div class="timeline">${courses}</div><ul>${links}</ul>`)}
        </div>
        ${section("Featured Technical Projects", `<div class="projects">${projects}</div>`)}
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
                  <a class="button primary" data-builder-download href="downloads/sandeep-patil-resume-modern.pdf">Download selected PDF</a>
                  <a class="button" data-builder-open href="formats/preview.html?format=modern&contact=public">Open printable view</a>
                </div>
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
      const fileName = pdfFileName(format, role, contact);
      const url = printableUrl(format, role, contact);
      renderResume(preview, format, {
        privateContact: contact === "private",
        variantId: role === "default" ? undefined : role,
      });
      downloadLink.href = `downloads/${fileName}`;
      openLink.href = url;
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
    renderResume(root, template, {
      privateContact: contact === "private",
      variantId,
    });
  }

  window.resumeRenderer = { renderResume };
  renderHome();
  renderFormatPage();
})();
