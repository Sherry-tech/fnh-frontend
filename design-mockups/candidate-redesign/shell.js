// Renders the shared top bar + sidebar. <body data-active="jobs|inbox|closeup|profile">
(function () {
  const I = window.I;
  const active = document.body.dataset.active;
  const nav = [
    ['profile', 'user', 'My Profile'],
    ['jobs', 'search', 'Job Search'],
    ['inbox', 'chat', 'Inbox'],
    ['closeup', 'video', 'Close-up'],
  ];
  document.getElementById('topbar').outerHTML = `
  <header class="topbar">
    <img class="logo" src="assets/find-hire-logo-light.svg" alt="Find &amp; Hire">
    <div class="right">
      <button class="icon-btn soft">${I('settings')}</button>
    </div>
  </header>`;
  document.getElementById('side').outerHTML = `
  <aside class="side">
    <div class="profile">
      <img src="assets/me.png" alt="">
      <div><b>shaharyar metru</b><span class="role-chip">Candidate</span></div>
    </div>
    <nav class="nav">
      ${nav.map(([k, ic, l]) => `<a class="${k === active ? 'on' : ''}">${I(ic)}${l}</a>`).join('')}
    </nav>
  </aside>`;
  const foot = document.getElementById('footer');
  if (foot) foot.outerHTML = `
  <footer class="footer">
    <div class="fwrap">
      <div class="fcols">
        <div class="fbrand"><img src="assets/find-hire-logo-dark.svg" alt="Find &amp; Hire"></div>
        <div><h6>Company</h6><a>About Us</a></div>
        <div><h6>Information</h6><a>Imprint</a><a>Privacy</a><a>Terms &amp; Condition</a></div>
        <div><h6>Studios</h6><a>Köln</a><a>Berlin</a><a>Hamburg</a></div>
        <div><h6>Social Networks</h6><div class="soc"><span>${I('instagram')}</span><span>${I('facebook')}</span><span>${I('linkedin')}</span></div></div>
      </div>
      <div class="fbar">
        <div class="langsel"><b>Languages:</b><span class="sel">English ${I('chev-down','sm')}</span></div>
        <div class="copy">© 2018 - 2026 | <b>Find &amp; Hire GmbH</b></div>
      </div>
    </div>
  </footer>`;
})();
