import { renderEmbedEditor } from './embed-editor.js?v=3';
import { embedSections } from './locations.js';

const stylesheet = new URL('./workspace.css?v=3', import.meta.url).href;
const embedStyles = new URL('./embed.css?v=4', import.meta.url).href;
function element(tag, text = '', attrs = {}, children = []) {
  const node = document.createElement(tag);
  node.textContent = text;
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}
const box = (className, ...children) => element('div', '', { class: className }, children);
const p = text => element('p', text);
const heading = text => element('h3', text);
const field = (label, control) => element('label', label, {}, [control]);
function button(label, onClick, primary = false) {
  const control = element('button', label, { type: 'button', ...(primary ? { class: 'vm-primary' } : {}) });
  control.onclick = onClick;
  return control;
}

export function mountWorkspace(host, { provider, freelance, signal }) {
  for (const href of [stylesheet, embedStyles]) {
    if (!document.querySelector('link[href="' + href + '"]')) document.head.append(element('link', '', { href, rel: 'stylesheet' }));
  }
  const status = element('p', '', { class: 'vm-banner', role: 'status', hidden: '' });
  const content = box('vm-collection');
  const title = element('h3', '', { class: 'vm-delete-title' });
  const message = p('');
  const actions = box('vm-actions');
  const dialog = element('dialog', '', { class: 'vm-dialog', 'aria-label': 'Confirm removal' }, [title, message, actions]);
  const section = embedSections[provider];
  const titleText = provider === 'youtube' ? 'Wedding Films' : freelance ? 'Freelance Reels' : 'Wedding Reels';
  const intro = box('vm-intro', box('vm-detail', heading(titleText),
    p('Paste a public ' + section.service + ' link, preview it, and choose where it appears on the website.')));
  host.replaceChildren(box('vm-shell', intro, status, content, dialog));

  function show(text, kind = 'error') {
    status.textContent = text;
    status.dataset.kind = kind;
    status.hidden = !text;
  }
  function confirm(label, summary, action) {
    if (signal.aborted || dialog.open) return Promise.resolve(false);
    title.textContent = label;
    message.textContent = summary;
    actions.replaceChildren(button('Cancel', () => dialog.close('no')), button(action, () => dialog.close('yes'), true));
    dialog.returnValue = '';
    dialog.showModal();
    return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue === 'yes'), { once: true }));
  }
  signal.addEventListener('abort', () => { if (dialog.open) dialog.close(); }, { once: true });
  renderEmbedEditor(content, { provider, freelance, element, box, field, button, heading, p, confirm, show, notify: text => show(text, 'success') });
}
