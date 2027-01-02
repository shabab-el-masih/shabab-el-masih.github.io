(function () {
  'use strict';

  const NS = 'ShababFavoritesNotebook';
  const STORE_KEY = 'shabab-favorites-notebook-v1';
  const TYPE_ORDER = ['verse', 'prayer', 'hymn', 'story', 'reflection'];
  const TYPE_LABELS = {
    verse: 'آيات',
    prayer: 'صلوات',
    hymn: 'ترانيم',
    story: 'قصص',
    reflection: 'تأملات'
  };
  const root = document.querySelector('.sfn-module');
  if (!root) return;

  let serial = 0;
  let editingNoteId = null;
  let state = readState();
  const favoriteList = root.querySelector('[data-sfn-list="favorites"]');
  const noteList = root.querySelector('[data-sfn-list="notes"]');
  const favoriteStatus = root.querySelector('[data-sfn-status="favorites"]');
  const noteStatus = root.querySelector('[data-sfn-status="notes"]');
  const noteForm = root.querySelector('[data-sfn-form="note"]');

  function readState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { favorites: [], notes: [], theme: 'day' };
      const parsed = JSON.parse(raw);
      return {
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites.filter(validFavorite) : [],
        notes: Array.isArray(parsed.notes) ? parsed.notes.filter(validNote) : [],
        theme: parsed.theme === 'night' ? 'night' : 'day'
      };
    } catch (error) {
      return { favorites: [], notes: [], theme: 'day' };
    }
  }

  function validFavorite(item) {
    return !!item && TYPE_ORDER.includes(item.type) && typeof item.text === 'string' && typeof item.id === 'string';
  }

  function validNote(item) {
    return !!item && typeof item.id === 'string' && typeof item.text === 'string';
  }

  function saveState(statusTarget) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      showStatus(statusTarget, 'المساحة على الجهاز مش كفاية للحفظ.', true);
      return false;
    }
  }

  function makeId(prefix) {
    serial += 1;
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return prefix + '-' + window.crypto.randomUUID();
    return prefix + '-' + Date.now().toString(36) + '-' + serial.toString(36);
  }

  function showStatus(target, text, isError) {
    target.textContent = text || '';
    target.classList.toggle('is-error', !!isError);
  }

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'تاريخ مش متسجل';
    try {
      return new Intl.DateTimeFormat('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
    } catch (error) {
      return date.toLocaleDateString();
    }
  }

  function createEmpty(text) {
    const node = make('div', 'sfn-empty', text);
    node.dataset.sfnEmpty = 'true';
    return node;
  }

  function ensureFavoriteGroups() {
    favoriteList.replaceChildren();
    TYPE_ORDER.forEach(function (type) {
      const group = make('section', 'sfn-group');
      group.dataset.sfnGroup = type;
      const title = make('h2', 'sfn-group-title', TYPE_LABELS[type]);
      const cards = make('div', 'sfn-group-cards');
      group.append(title, cards);
      favoriteList.append(group);
    });
  }

  function favoriteCard(item) {
    const card = make('article', 'sfn-card');
    card.dataset.sfnFavoriteId = item.id;
    const copy = make('div', 'sfn-card-copy');
    const title = make('h3', 'sfn-card-title', item.title || TYPE_LABELS[item.type]);
    const text = make('p', 'sfn-card-text', item.text);
    copy.append(title, text);
    const remove = make('button', 'sfn-delete', '×');
    remove.type = 'button';
    remove.dataset.sfnRemoveFavorite = item.id;
    remove.setAttribute('aria-label', 'احذف من المفضلة');
    card.append(copy, remove);
    return card;
  }

  function renderFavorites() {
    ensureFavoriteGroups();
    TYPE_ORDER.forEach(function (type) {
      const groupCards = favoriteList.querySelector('[data-sfn-group="' + type + '"] .sfn-group-cards');
      const items = state.favorites.filter(function (item) { return item.type === type; });
      if (!items.length) {
        groupCards.append(createEmpty('لسه مفيش حاجة هنا.'));
      } else {
        items.forEach(function (item) { groupCards.append(favoriteCard(item)); });
      }
    });
  }

  function noteCard(item) {
    const card = make('article', 'sfn-card');
    card.dataset.sfnNoteId = item.id;
    const copy = make('div', 'sfn-card-copy');
    const title = make('h3', 'sfn-card-title', item.title || 'ملاحظة');
    const text = make('p', 'sfn-card-text', item.text);
    copy.append(title, text);
    const date = make('div', 'sfn-card-date', formatDate(item.updatedAt || item.createdAt));
    const edit = make('button', 'sfn-secondary sfn-note-edit', 'تعديل');
    edit.type = 'button';
    edit.dataset.sfnEditNote = item.id;
    edit.setAttribute('aria-label', 'عدّل الملاحظة');
    const remove = make('button', 'sfn-delete', '×');
    remove.type = 'button';
    remove.dataset.sfnRemoveNote = item.id;
    remove.setAttribute('aria-label', 'احذف الملاحظة');
    const controls = make('div', 'sfn-note-card-controls');
    controls.append(edit, remove);
    card.append(copy, date, controls);
    return card;
  }

  function renderNotes() {
    const query = (root.querySelector('[data-sfn-search]').value || '').trim().toLocaleLowerCase('ar-EG');
    let empty = noteList.querySelector('[data-sfn-empty]');
    if (!empty) {
      empty = createEmpty('لسه مفيش ملاحظات.');
      noteList.append(empty);
    }
    let visibleCount = 0;
    state.notes.forEach(function (item) {
      let card = noteList.querySelector('[data-sfn-note-id="' + CSS.escape(item.id) + '"]');
      if (!card) {
        card = noteCard(item);
        noteList.append(card);
      }
      card.querySelector('.sfn-card-title').textContent = item.title || 'ملاحظة';
      card.querySelector('.sfn-card-text').textContent = item.text;
      card.querySelector('.sfn-card-date').textContent = formatDate(item.updatedAt || item.createdAt);
      const matches = !query || (item.title + ' ' + item.text).toLocaleLowerCase('ar-EG').includes(query);
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });
    Array.from(noteList.querySelectorAll('[data-sfn-note-id]')).forEach(function (card) {
      if (!state.notes.some(function (item) { return item.id === card.dataset.sfnNoteId; })) card.remove();
    });
    empty.textContent = query ? 'مفيش ملاحظة بالكلمة دي.' : 'لسه مفيش ملاحظات.';
    empty.hidden = visibleCount > 0;
  }

  function setTheme() {
    root.dataset.sfnTheme = state.theme;
    const button = root.querySelector('[data-sfn-action="theme"]');
    const label = button.querySelector('span');
    label.textContent = state.theme === 'day' ? 'نهار' : 'ليل';
    button.firstChild.textContent = state.theme === 'day' ? '☼ ' : '☾ ';
  }

  function addFavorite(item) {
    if (!item || !TYPE_ORDER.includes(item.type) || typeof item.text !== 'string' || !item.text.trim()) {
      throw new TypeError('المفضلة محتاجة نوع معروف ومحتوى مكتوب.');
    }
    const favorite = {
      id: makeId('fav'),
      type: item.type,
      title: typeof item.title === 'string' ? item.title.trim() : '',
      text: item.text.trim(),
      createdAt: new Date().toISOString()
    };
    state.favorites.push(favorite);
    if (!saveState(favoriteStatus)) {
      state.favorites.pop();
      return null;
    }
    const cards = favoriteList.querySelector('[data-sfn-group="' + favorite.type + '"] .sfn-group-cards');
    const empty = cards.querySelector('[data-sfn-empty]');
    if (empty) empty.remove();
    cards.append(favoriteCard(favorite));
    showStatus(favoriteStatus, 'اتحفظت في المفضلة.');
    return Object.assign({}, favorite);
  }

  function removeFavorite(id) {
    const index = state.favorites.findIndex(function (item) { return item.id === id; });
    if (index < 0) return false;
    const removed = state.favorites[index];
    state.favorites.splice(index, 1);
    if (!saveState(favoriteStatus)) {
      state.favorites.splice(index, 0, removed);
      return false;
    }
    const card = favoriteList.querySelector('[data-sfn-favorite-id="' + CSS.escape(id) + '"]');
    if (card) card.remove();
    const cards = favoriteList.querySelector('[data-sfn-group="' + removed.type + '"] .sfn-group-cards');
    if (!cards.querySelector('.sfn-card')) cards.append(createEmpty('لسه مفيش حاجة هنا.'));
    showStatus(favoriteStatus, 'اتشالت من المفضلة.');
    return true;
  }

  function saveNote(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = form.elements.title.value.trim();
    const text = form.elements.text.value.trim();
    if (!text) {
      showStatus(noteStatus, 'اكتب الملاحظة الأول.', true);
      return;
    }
    const now = new Date().toISOString();
    if (editingNoteId) {
      const index = state.notes.findIndex(function (item) { return item.id === editingNoteId; });
      if (index < 0) {
        editingNoteId = null;
        showStatus(noteStatus, 'الملاحظة دي مش موجودة دلوقتي.', true);
        return;
      }
      const old = state.notes[index];
      state.notes[index] = Object.assign({}, old, { title: title, text: text, updatedAt: now });
      if (!saveState(noteStatus)) {
        state.notes[index] = old;
        return;
      }
      editingNoteId = null;
      form.reset();
      root.querySelector('[data-sfn-submit-note]').textContent = 'احفظ الملاحظة';
      root.querySelector('[data-sfn-cancel-edit]').hidden = true;
      renderNotes();
      showStatus(noteStatus, 'اتعدّلت الملاحظة.');
      return;
    }
    const note = { id: makeId('note'), title: title, text: text, createdAt: now, updatedAt: now };
    state.notes.push(note);
    if (!saveState(noteStatus)) {
      state.notes.pop();
      return;
    }
    form.reset();
    renderNotes();
    showStatus(noteStatus, 'اتحفظت الملاحظة.');
  }

  function beginEdit(id) {
    const item = state.notes.find(function (note) { return note.id === id; });
    if (!item) return;
    editingNoteId = id;
    noteForm.elements.title.value = item.title;
    noteForm.elements.text.value = item.text;
    root.querySelector('[data-sfn-submit-note]').textContent = 'احفظ التعديل';
    root.querySelector('[data-sfn-cancel-edit]').hidden = false;
    showStatus(noteStatus, 'عدّل اللي محتاجه واحفظ.');
  }

  function removeNote(id) {
    const index = state.notes.findIndex(function (item) { return item.id === id; });
    if (index < 0) return false;
    const removed = state.notes[index];
    state.notes.splice(index, 1);
    if (!saveState(noteStatus)) {
      state.notes.splice(index, 0, removed);
      return false;
    }
    if (editingNoteId === id) cancelEdit();
    const card = noteList.querySelector('[data-sfn-note-id="' + CSS.escape(id) + '"]');
    if (card) card.remove();
    if (!noteList.querySelector('.sfn-card')) renderNotes();
    showStatus(noteStatus, 'اتحذفت الملاحظة.');
    return true;
  }

  function cancelEdit() {
    editingNoteId = null;
    noteForm.reset();
    root.querySelector('[data-sfn-submit-note]').textContent = 'احفظ الملاحظة';
    root.querySelector('[data-sfn-cancel-edit]').hidden = true;
  }

  root.addEventListener('click', function (event) {
    const tab = event.target.closest('[data-sfn-tab]');
    if (tab) {
      const selected = tab.dataset.sfnTab;
      root.querySelectorAll('[data-sfn-tab]').forEach(function (button) {
        const active = button.dataset.sfnTab === selected;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', String(active));
      });
      root.querySelectorAll('[data-sfn-panel]').forEach(function (panel) {
        panel.hidden = panel.dataset.sfnPanel !== selected;
      });
      return;
    }
    const favoriteRemove = event.target.closest('[data-sfn-remove-favorite]');
    if (favoriteRemove) { removeFavorite(favoriteRemove.dataset.sfnRemoveFavorite); return; }
    const noteEdit = event.target.closest('[data-sfn-edit-note]');
    if (noteEdit) { beginEdit(noteEdit.dataset.sfnEditNote); return; }
    const noteRemove = event.target.closest('[data-sfn-remove-note]');
    if (noteRemove) { removeNote(noteRemove.dataset.sfnRemoveNote); return; }
    if (event.target.closest('[data-sfn-cancel-edit]')) cancelEdit();
    if (event.target.closest('[data-sfn-action="theme"]')) {
      state.theme = state.theme === 'day' ? 'night' : 'day';
      setTheme();
      saveState(noteStatus);
    }
  });

  root.querySelector('[data-sfn-form="favorite"]').addEventListener('submit', function (event) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = addFavorite({ type: form.elements.type.value, title: form.elements.title.value, text: form.elements.text.value });
    if (result) form.reset();
  });
  noteForm.addEventListener('submit', saveNote);
  root.querySelector('[data-sfn-search]').addEventListener('input', renderNotes);

  ensureFavoriteGroups();
  renderFavorites();
  renderNotes();
  setTheme();

  window[NS] = Object.freeze({
    addFavorite: addFavorite,
    removeFavorite: removeFavorite,
    addNote: function (item) {
      if (!item || typeof item.text !== 'string' || !item.text.trim()) throw new TypeError('الملاحظة محتاجة محتوى مكتوب.');
      const now = new Date().toISOString();
      const note = { id: makeId('note'), title: typeof item.title === 'string' ? item.title.trim() : '', text: item.text.trim(), createdAt: now, updatedAt: now };
      state.notes.push(note);
      if (!saveState(noteStatus)) { state.notes.pop(); return null; }
      renderNotes();
      return Object.assign({}, note);
    },
    listFavorites: function () { return state.favorites.map(function (item) { return Object.assign({}, item); }); },
    listNotes: function () { return state.notes.map(function (item) { return Object.assign({}, item); }); },
    version: '1.0.0'
  });
})();
