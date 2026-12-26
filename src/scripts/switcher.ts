/** Quick switcher (Ctrl+K): jump to any page or section in the current language. */
import { client, closeButton, el, openDialog, t } from './core';

interface Item { t: string; u: string; p?: string }
let items: Item[] | undefined;
let dialog: HTMLDialogElement | undefined;
let input: HTMLInputElement, list: HTMLUListElement, empty: HTMLElement;
let active = 0;

/** "Giriş", "giris" and "GİRİŞ" all find the same entry. */
const fold = (s: string) => s.replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function select(index: number) {
  const options = [...list.children] as HTMLElement[];
  if (!options.length) { input.removeAttribute('aria-activedescendant'); return; }
  active = (index + options.length) % options.length;
  options.forEach((o, i) => o.setAttribute('aria-selected', String(i === active)));
  input.setAttribute('aria-activedescendant', options[active]!.id);
  options[active]!.scrollIntoView({ block: 'nearest' });
}

function draw() {
  const words = fold(input.value).split(/\s+/).filter(Boolean);
  const found = items!.filter((i) => (words.length ? words.every((w) => fold(`${i.t} ${i.p ?? ''}`).includes(w)) : !i.p));
  list.replaceChildren(...found.map((item, i) => {
    const li = el('li', '', '', { role: 'option', id: `sw-${i}` });
    const a = el('a', '', '', { href: item.u, tabindex: '-1' });
    a.append(el('span', '', item.t));
    if (item.p) a.append(el('small', '', item.p));
    a.addEventListener('click', () => dialog!.close());
    li.append(a);
    li.addEventListener('pointermove', () => { if (active !== i) select(i); });
    return li;
  }));
  empty.hidden = found.length > 0;
  select(0);
}

function build() {
  dialog = el('dialog', 'modal switcher', '', { 'aria-label': t.switcherTitle });
  const body = el('div', 'modal-body');
  const head = el('div', 'modal-head');
  head.append(el('p', '', t.switcherTitle), closeButton());
  input = el('input', '', '', {
    type: 'text', placeholder: t.switcherField, 'aria-label': t.switcherField, autocomplete: 'off', spellcheck: 'false',
    role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'sw-list', 'aria-autocomplete': 'list', enterkeyhint: 'go',
  });
  list = el('ul', '', '', { id: 'sw-list', role: 'listbox', 'aria-label': t.pages });
  empty = el('p', 'switcher-empty', t.noResult, { role: 'status' });
  empty.hidden = true;
  body.append(head, input, list, empty);
  dialog.append(body);
  document.body.append(dialog);
  input.addEventListener('input', draw);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); select(active + 1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); select(active - 1); }
    if (e.key === 'Enter') { e.preventDefault(); list.children[active]?.querySelector('a')?.click(); }
  });
}

export async function openSwitcher(from?: Element | null) {
  if (dialog?.open) return dialog.close();
  if (document.querySelector('dialog:modal')) return;
  items ??= await fetch(`/data/${client.lang}.json`).then((r) => r.json());
  if (!dialog) build();
  input.value = '';
  openDialog(dialog!, from === document.body ? null : from);
  draw();
  input.focus();
}
