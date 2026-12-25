import { embedMedia, mountEmbed, parseSectionLink } from './embed.js?v=4';
import { embedSections, freelancePlacements, locations, publicPlacements } from './locations.js?v=2';
import { freelanceExamples, isExampleMarker } from './starter-reels.js';

export function renderEmbedEditor(host, { provider, freelance, element, box, field, button, heading, p, confirm, show, notify }) {
  const repo = window.studioFirebase?.videoEmbeds;
  if (!repo) { host.append(p('Firebase is still loading. Reopen this tab in a moment.')); return; }

  const form = element('form', '', { class: 'vm-card vm-editor' });
  const section = embedSections[provider];
  const isVideo = provider === 'youtube';
  const placementKeys = isVideo ? section.placements : freelance ? freelancePlacements : ['reels'];
  const defaultPlacement = freelance ? 'freelance-vehicle' : section.defaultPlacement;
  const libraryTitle = isVideo ? 'Wedding Films library' : freelance ? 'Freelance Reels library' : 'Wedding Reels library';
  const title = element('input', '', { maxlength: 140 });
  const url = element('input', '', { required: '', maxlength: 500, type: 'text', inputmode: 'url',
    placeholder: isVideo ? 'https://www.youtube.com/watch?v=…' : 'https://www.instagram.com/reel/…' });
  const description = element('textarea', '', { maxlength: 900, rows: 3 });
  const player = box('vm-embed-preview');
  let previewTimer;
  function renderPreview() {
    player.replaceChildren();
    if (!url.value.trim()) return;
    try {
      mountEmbed(player, { ...parseSectionLink(url.value, provider), title: title.value });
    } catch (error) { player.append(p(error.message)); }
  }
  url.oninput = () => {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => { if (form.isConnected) renderPreview(); }, 300);
  };
  const placements = placementKeys.map(key => {
    const { title } = locations[key];
    const checkbox = element('input', '', { type: 'checkbox' });
    const order = element('input', '', { type: 'number', value: 0, min: 0, max: key === 'reels' ? 9998 : 9999, 'aria-label': title + ' display order' });
    checkbox.disabled = !isVideo && !freelance;
    checkbox.onchange = () => { order.disabled = !checkbox.checked; };
    return { key, checkbox, order, row: box('vm-placement', element('label', title, { class: 'vm-check' }, [checkbox]), order) };
  });
  const save = element('button', 'Save draft', { type: 'submit' });
  const publish = element('button', 'Publish ' + section.singular, { type: 'submit', class: 'vm-primary' });
  const clear = button('New ' + section.singular, () => edit());
  const list = box('vm-card vm-collection');
  const listStatus = element('p', 'Loading ' + section.plural + '…', { role: 'status' });
  let selected;
  let busy = false;

  function edit(entry) {
    selected = entry;
    title.value = entry?.title || '';
    url.value = entry ? embedMedia(entry)?.original || '' : '';
    description.value = entry?.description || '';
    placements.forEach(({ key, checkbox, order }) => {
      checkbox.checked = checkbox.disabled || (entry ? Object.hasOwn(entry.placements || {}, key) : key === defaultPlacement);
      order.disabled = !checkbox.checked;
      order.value = entry?.placements?.[key] ?? 0;
    });
    if (entry && !placements.some(row => row.checkbox.checked)) {
      const fallback = placements.find(row => row.key === defaultPlacement);
      fallback.checkbox.checked = true;
      fallback.order.disabled = false;
    }
    clearTimeout(previewTimer);
    renderPreview();
    save.textContent = entry?.published ? 'Unpublish and save draft' : 'Save draft';
    publish.textContent = entry?.published ? 'Update ' + section.singular : 'Publish ' + section.singular;
  }

  function errorMessage(error) {
    return error.code === 'permission-denied'
      ? 'Embed publishing needs the updated Firestore rules for videoEmbeds. Check the Firebase setup guide or sign in again as admin.'
      : error.message;
  }

  async function refresh() {
    list.replaceChildren(heading(libraryTitle), listStatus);
    listStatus.textContent = 'Loading ' + section.plural + '…';
    try {
      const allEntries = await repo.list();
      const entries = allEntries.filter(entry => entry.provider === provider && !isExampleMarker(entry) && (!isVideo || !entry.portrait))
        .map(entry => ({ ...entry, placements: publicPlacements(entry.placements) }))
        .filter(entry => placementKeys.some(key => Object.hasOwn(entry.placements, key)));
      listStatus.textContent = entries.length ? entries.length + ' · ' + section.plural : 'No ' + section.plural + ' yet.';
      if (freelance) {
        for (const key of freelancePlacements) {
          const example = freelanceExamples[key];
          const hidden = allEntries.some(entry => entry.id === example.id);
          const toggle = button(hidden ? 'Restore example' : 'Remove example', async () => {
            if (busy || !hidden && !await confirm('Remove this example?', 'The example will stop appearing in ' + locations[key].title + '.', 'Remove example')) return;
            busy = true;
            try {
              await repo.setExampleHidden(key, !hidden);
              window.dispatchEvent(new Event('studio:videos-updated'));
              notify(hidden ? 'Example restored.' : 'Example removed.');
              await refresh();
            } catch (error) { show(errorMessage(error)); }
            finally { busy = false; }
          });
          list.append(box('vm-card vm-heading', box('vm-detail', heading(example.title),
            p(locations[key].title + (hidden ? ' · Example hidden' : ' · Instagram example'))), box('vm-actions', toggle)));
        }
      }
      entries.sort((a, b) => a.title.localeCompare(b.title));
      for (const entry of entries) {
        const editButton = button('Edit', () => { edit(entry); form.scrollIntoView({ block: 'start' }); title.focus(); });
        const remove = button('Delete', async () => {
          const others = Object.fromEntries(Object.entries(entry.placements).filter(([key]) => !placementKeys.includes(key)));
          const shared = Object.keys(others).length > 0;
          if (busy || !await confirm(shared ? 'Remove from this section?' : 'Delete this embed?',
            shared ? 'The reel will remain in its other website sections.' : 'The original video stays on its platform.',
            shared ? 'Remove placement' : 'Delete embed')) return;
          busy = true;
          try {
            if (shared) {
              await repo.save({ ...entry, url: embedMedia(entry).original, placements: others });
            } else {
              await repo.remove(entry.id);
            }
            if (selected?.id === entry.id) edit();
            window.dispatchEvent(new Event('studio:videos-updated'));
            notify(shared ? 'Placement removed.' : 'Embed deleted.');
            await refresh();
          } catch (error) { show(errorMessage(error)); }
          finally { busy = false; }
        });
        list.append(box('vm-card vm-heading', box('vm-detail', heading(entry.title),
          p((embedMedia(entry)?.label || 'External video') + (entry.published ? ' · Published' : ' · Draft'))),
        box('vm-actions', editButton, remove)));
      }
    } catch (error) {
      listStatus.textContent = errorMessage(error);
      list.append(button('Retry', refresh));
    }
  }

  form.onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    const selectedPlacements = Object.fromEntries(placements.filter(row => row.checkbox.checked).map(row => [row.key, Number(row.order.value)]));
    if (!Object.keys(selectedPlacements).length) { show('Choose at least one website section.'); return; }
    const otherPlacements = Object.fromEntries(Object.entries(selected?.placements || {}).filter(([key]) => !placementKeys.includes(key)));
    const published = event.submitter === publish;
    busy = true;
    save.disabled = publish.disabled = true;
    show('');
    try {
      await repo.save({ provider, id: selected?.id, title: title.value, url: url.value, description: description.value,
        placements: { ...otherPlacements, ...selectedPlacements }, published });
      window.dispatchEvent(new Event('studio:videos-updated'));
      notify(published ? (isVideo ? 'Video published in the selected website sections.' : 'Reel published in the selected website sections.') : 'Embed saved as a draft.');
      edit();
      await refresh();
    } catch (error) { show(errorMessage(error)); }
    finally { busy = false; save.disabled = publish.disabled = false; }
  };

  const details = element('details', '', { class: 'vm-collection' }, [
    element('summary', 'Optional details and website placement'),
    box('vm-fields', field('Title', title), field('Description', description)),
    heading('Display on Website'),
    ...(isVideo ? [p('Choose an event category to replace its starter film.')] : []),
    box('vm-placement-list', ...placements.map(row => row.row))
  ]);
  form.append(heading('Add a ' + section.singular),
    field(isVideo ? 'YouTube video link' : 'Public Instagram Reel link', url), player,
    box('vm-actions', publish, save, clear), details);
  host.append(form, list);
  edit();
  refresh();
}
