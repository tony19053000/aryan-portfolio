/* Minimal portfolio: intentionally dependency free and visible before initialization. */
(function () {
  'use strict';
  var escapeHTML = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  };
  function externalAttributes(link) {
    return ' href="' + escapeHTML(link) + '" target="_blank" rel="noopener noreferrer"';
  }
  function contactOrLink(label, link, className) {
    if (link) return '<a class="' + className + '"' + externalAttributes(link) + '>' + label + '</a>';
    return '<button type="button" class="' + className + '" data-personal="' + (label === 'GITHUB' ? 'GitHub' : 'LinkedIn') + '">' + label + '</button>';
  }
  function experienceCard(experience, index) {
    var fallback = {};
    var company = experience.company || fallback.company || '';
    var logo = experience.logo || '';
    var bullets = experience.bullets || experience.details || fallback.bullets || [];
    var technologies = experience.tech || experience.skills || fallback.tech || [];
    return '<details class="minimal-glass minimal-experience">' +
      '<summary><div class="minimal-experience-header"><div class="minimal-employer-logo">' +
      (logo ? '<img src="' + escapeHTML(logo) + '" alt="" width="80" height="80" loading="lazy">' : escapeHTML(company.slice(0, 1))) +
      '</div><div class="minimal-employer"><div class="minimal-employer-line"><h3>' + escapeHTML(company) + '</h3><span class="minimal-date">' + escapeHTML(experience.dates || experience.duration || fallback.dates) + '</span></div>' +
      '<h4>' + escapeHTML(experience.role || fallback.role) + '</h4></div><span class="minimal-expand" aria-hidden="true">+</span></div>' +
      '<p class="minimal-experience-summary">' + escapeHTML(experience.summary || experience.desc || fallback.summary) + '</p><span class="minimal-sr-only">Show experience details</span></summary>' +
      '<div class="minimal-experience-details"><ul>' + bullets.map(function (bullet) { return '<li>' + escapeHTML(bullet) + '</li>'; }).join('') + '</ul>' +
      '<div class="minimal-experience-tech">' + technologies.map(function (skill) { return '<span>' + escapeHTML(skill) + '</span>'; }).join('') + '</div></div></details>';
  }
  function projectCard(project, index) {
    var fallback = {};
    var name = project.name || project.title || fallback.name;
    var image = project.image || project.img || fallback.image;
    var link = project.link || project.url;
    var tag = link ? 'a' : 'button';
    return '<div class="minimal-project-entry"><' + tag + ' class="minimal-project minimal-glass"' + (link ? externalAttributes(link) : ' type="button" data-action="contact"') + ' aria-label="' + escapeHTML(name) + (link ? ' — open project in a new tab' : ' — request project details') + '">' +
      (image ? '<img class="minimal-project-image" src="' + escapeHTML(image) + '" alt="' + escapeHTML(project.imageAlt || name) + '" loading="lazy" width="1000" height="563">' : '<div class="minimal-project-image" style="display:grid;place-items:center;min-height:180px">' + escapeHTML(project.previewNote) + '</div>') +
      '<div class="minimal-project-caption"><span>' + escapeHTML(project.category || project.cat || fallback.category) + '</span><h3>' + escapeHTML(name) + '</h3><p>' + escapeHTML(project.description || project.desc || fallback.description) + '</p><p>' + (project.tech||[]).map(escapeHTML).join(' · ') + '</p><p>' + escapeHTML(project.previewNote) + '</p></div></' + tag + '>' + (project.demo ? '<p><a' + externalAttributes(project.demo) + '>Live demo: ' + escapeHTML(name) + '</a></p>' : '') + '</div>';
  }
  window.renderMinimal = function () {
    var data = window.PORTFOLIO || {};
    var name = data.name || 'Aryan Kumar';
    var firstName = data.firstName || name.split(' ')[0];
    var lastName = data.lastName || name.split(' ').slice(1).join(' ') || 'Kumar';
    var projects = (data.projects || []).filter(function (project) { return !project.hidden; });
    var experiences = data.experiences || [];
    var skills = data.skillGroups || [];
    var social = data.socials || {};
    return '<div class="minimal-theme"><div class="minimal-liquid-bg" aria-hidden="true"><i></i><i></i><i></i></div>' +
      '<nav class="minimal-nav" aria-label="Portfolio navigation"><a class="minimal-glass minimal-pill" href="/">← Back Home</a><a class="minimal-glass minimal-pill minimal-switch" href="/pokemon">Ben 10 Mode <span aria-hidden="true">↗</span></a></nav>' +
      '<main class="minimal-container" id="main-content"><header class="minimal-hero"><div class="minimal-avatar"><img src="' + escapeHTML(data.photo || '/assets/avatar.svg') + '" alt="' + escapeHTML(name) + '" width="122" height="122"></div><span class="minimal-hero-subtitle">' + escapeHTML(data.role || 'Software Engineer') + '</span>' +
      '<h1>' + escapeHTML(firstName) + '<br>' + escapeHTML(lastName) + '</h1><p class="minimal-hero-description">' + escapeHTML(data.intro || 'Specializing in building high-performance backend systems and crafting fluid digital interfaces that push the boundaries of modern engineering.') + '</p></header>' +
      '<section class="minimal-about minimal-glass" aria-labelledby="minimal-about-title"><h2 id="minimal-about-title">About Me</h2><p>' + escapeHTML(data.about || "I am a Software Engineer driven by the challenge of building scalable, reliable, and efficient systems. With a strong foundation in backend engineering and a passion for interactive design, I bridge the gap between robust infrastructure and delightful user experiences. Currently, I'm focusing on distributed systems and high-performance Android applications.") + '</p></section>' +
      '<section class="minimal-about minimal-glass"><h2>Education</h2><p>' + escapeHTML(data.education.degree) + ' · ' + escapeHTML(data.education.institution) + '<br>' + escapeHTML(data.education.dates) + '<br>' + escapeHTML(data.location) + '</p><p><a' + externalAttributes(data.resume) + '>View resume</a></p></section>' +
      '<section aria-labelledby="minimal-skills-title"><h2 class="minimal-section-title" id="minimal-skills-title">Technical Arsenal</h2><div class="minimal-skills-grid">' + skills.map(function (group) {
        return '<div class="minimal-glass minimal-skill-category"><h3>' + group.name + '</h3><div class="minimal-skill-tags">' + group.items.map(function (skill) { return '<span>' + escapeHTML(skill) + '</span>'; }).join('') + '</div></div>';
      }).join('') + '</div></section>' +
      '<section aria-labelledby="minimal-experience-title"><h2 class="minimal-section-title" id="minimal-experience-title">Professional Journey</h2><div class="minimal-experience-list">' + experiences.map(experienceCard).join('') + '</div></section>' +
      '<section aria-labelledby="minimal-projects-title"><h2 class="minimal-projects-title" id="minimal-projects-title">Selected Works</h2><div class="minimal-gallery">' + projects.map(projectCard).join('') + '</div></section>' +
      '<section aria-labelledby="minimal-stats-title"><h2 class="minimal-section-title" id="minimal-stats-title">Coding Performance</h2><div class="minimal-stats-grid">' + (data.competitiveProgramming || []).map(function (stat) { return '<div class="minimal-glass minimal-stat"><h3>' + stat.platform + '</h3><div class="minimal-stat-rank" style="color:' + stat.color + '">' + escapeHTML(stat.rank) + '</div><p>' + (stat.rating ? escapeHTML(stat.rating) + ' rating' : '') + '</p><p><a' + externalAttributes(stat.url) + '>Profile</a></p><div class="minimal-solved">Solved: <strong>' + stat.solved + '</strong></div></div>'; }).join('') + '</div><p>' + escapeHTML(data.historicalStatsNote) + '</p><ul>' + (data.achievements||[]).map(function(item){return '<li>'+escapeHTML(item)+'</li>';}).join('') + '</ul></section>' +
      '<section class="minimal-about minimal-glass"><h2>Certifications</h2><ul>' + (data.certifications||[]).map(function(item){return '<li>'+escapeHTML(item)+'</li>';}).join('') + '</ul></section>' +
      '<section class="minimal-glass minimal-contact" aria-labelledby="minimal-contact-title"><h2 id="minimal-contact-title">Let\'s Build.</h2><p>Ready to engineer the next big thing?</p><button type="button" class="minimal-contact-button" data-action="contact">Get In Touch</button></section>' +
      '<footer class="minimal-footer"><span>© ' + new Date().getFullYear() + ' ' + escapeHTML(name.toUpperCase()) + '</span><div>' + contactOrLink('GITHUB', social.github, 'minimal-footer-link') + (social.linkedin ? contactOrLink('LINKEDIN', social.linkedin, 'minimal-footer-link') : '<span class="minimal-footer-link">LINKEDIN — COMING SOON</span>') + '</div></footer></main></div>';
  };
  window.initMinimal = function () {
    // Details/summary and project links work without script. Contact is delegated by the app.
    document.querySelectorAll('.minimal-theme [data-personal]').forEach(function (button) {
      button.addEventListener('click', function () {
        if (typeof window.openPersonalDetail === 'function') window.openPersonalDetail(button.dataset.personal);
      });
    });
  };
})();
