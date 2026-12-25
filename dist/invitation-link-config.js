window.RWS_INVITE_ENTRY = {
  url: './invitation/',
  liveUrl: 'https://wedding-studio-portal.web.app/invitation/'
};
document.addEventListener('DOMContentLoaded', () => {
  const link = document.getElementById('rws-invite-fab');
  if(link)link.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();location.assign(link.href)},true);
  if (link) link.href = location.protocol === 'file:' ? './invitation/index.html' : window.RWS_INVITE_ENTRY.url;
});
