import { heroPhoto } from './hero-photos.js';

export function setupHeroEditor(root, signal) {
  const settings = window.heroSettings;
  const editor = root.querySelector('#sd-hero-editor');
  const picker = editor.querySelector('select');
  const center = editor.querySelector('#hero-center');
  const lines = Array.from(editor.querySelectorAll('[data-line]'));
  const slots = Array.from(editor.querySelectorAll('[data-slot]'));
  const feedback = editor.querySelector('[role=status]');
  const save = root.querySelector('#sd-save-hero');
  const tasks = new Map();
  const draft = settings.read();
  let language = document.getElementById('studio-language').value;

  function thumbnail(slot, index) {
    slot.querySelector('img').src = heroPhoto(draft, index);
    slot.querySelector('button').hidden = !draft.photos[index];
  }
  function showLines() {
    lines.forEach((line, index) => { line.value = draft.lines[language][index]; });
  }
  function keepLines() {
    draft.lines[language] = lines.map((line, index) => line.value.trim() || settings.defaults.lines[language][index]);
  }
  picker.value = language;
  center.value = draft.center;
  showLines();
  slots.forEach(thumbnail);
  picker.onchange = () => {
    keepLines();
    language = picker.value;
    showLines();
  };
  slots.forEach((slot, index) => {
    const input = slot.querySelector('input');
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      const token = Symbol();
      const url = URL.createObjectURL(file);
      tasks.set(index, token);
      save.disabled = true;
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        if (signal.aborted || tasks.get(index) !== token) return;
        const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        draft.photos[index] = canvas.toDataURL('image/jpeg', .78);
        thumbnail(slot, index);
        feedback.textContent = '';
      } catch {
        if (tasks.get(index) === token) feedback.textContent = 'Choose a JPG, PNG or WebP image.';
      } finally {
        URL.revokeObjectURL(url);
        if (tasks.get(index) === token) {
          tasks.delete(index);
          input.value = '';
        }
        save.disabled = tasks.size > 0;
      }
    };
    slot.querySelector('button').onclick = () => {
      tasks.delete(index);
      input.value = '';
      save.disabled = tasks.size > 0;
      draft.photos[index] = '';
      thumbnail(slot, index);
    };
  });
  return {
    save() {
      if (tasks.size) throw Error('Wait for the photos to finish processing.');
      keepLines();
      draft.center = center.value.trim() || settings.defaults.center;
      if (JSON.stringify(settings.read()) !== JSON.stringify(draft)) {
        try {
          settings.save(draft);
        } catch {
          throw Error('Could not save hero settings in this browser.');
        }
        const hero = document.getElementById('wedding-hero');
        hero.src = hero.src;
      }
      center.value = draft.center;
      showLines();
    }
  };
}
