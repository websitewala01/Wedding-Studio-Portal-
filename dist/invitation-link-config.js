window.RWS_INVITE_ENTRY = {
  url: './invitation/'
};
(() => {
  function initInviteFab() {
    const link = document.getElementById('rws-invite-fab');
    if (!link || link.dataset.rwsInviteBound) return;
    link.dataset.rwsInviteBound = '1';
    const targetUrl = location.protocol === 'file:' ? './invitation/index.html' : window.RWS_INVITE_ENTRY.url;
    link.href = targetUrl;
    link.removeAttribute('target');
    link.removeAttribute('rel');
    link.addEventListener('click', (e) => {
      if (window.__STUDIO_PREVIEW_OFFLINE__) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      location.assign(link.href);
    }, true);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInviteFab, { once: true });
  } else {
    initInviteFab();
  }
})();
