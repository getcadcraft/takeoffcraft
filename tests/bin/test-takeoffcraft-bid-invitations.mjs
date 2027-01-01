#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Inviting bidders. More than 60 people at a time: the first 60 were invited, the rest were dropped and the box was emptied without a
 * word; now nothing is sent and the dialog says how many to take out. People the site did not invite stay in the box. What was sent
 * cannot be taken back, so Undo and Redo leave it in the takeoff (its id is the only way to the prices). "0 people" and "1 people" in
 * the answer of Get prices. The dialogs run here without a browser, on stand-in page elements and a stand-in for the website: nothing
 * is mailed.
 * Run: node bin/test-takeoffcraft-bid-invitations.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

// ---- stand-ins for the page: just what the dialogs touch ----
class Node {
  constructor(tag) { Object.assign(this, { tagName: String(tag).toUpperCase(), className: '', dataset: {}, style: {}, kids: [], attrs: {}, on: {}, disabled: false, hidden: false, checked: false, value: '', rows: 1, maxLength: -1, colSpan: 1 }); }
  get classList() { const n = this; return { add: (c) => { n.className += ' ' + c; }, remove() {}, toggle: () => false }; }
  addEventListener(k, f) { (this.on[k] ??= []).push(f); }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'value') this.value = v; }
  append(...kids) { for (const k of kids) { if (k instanceof Node) k.parent = this; this.kids.push(k); } }
  replaceChildren(...kids) { this.kids = []; this.append(...kids); }
  remove() { if (this.parent) this.parent.kids = this.parent.kids.filter((k) => k !== this); }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  focus() {}
  showModal() {}
  close() { this.fire('close'); }
  fire(k) { for (const f of this.on[k] || []) f({ target: this, preventDefault() {}, stopPropagation() {} }); }
  click() { if (!this.disabled) this.fire('click'); }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' ').replace(/\s+/g, ' ').trim(); }
  set textContent(v) { this.kids = [String(v)]; }
}
const all = (n, out = []) => { if (n instanceof Node) { out.push(n); n.kids.forEach((k) => all(k, out)); } return out; };
const find = (n, key, v) => all(n).find((x) => key in x.dataset && (v === undefined || x.dataset[key] === v)) || null;
globalThis.document = { createElement: (tag) => new Node(tag), activeElement: null };
const settle = async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0)); };

// ---- a stand-in for the website, reached the way a desktop app reaches it ----
const PATH = '/api/v1/bids/packages';
const SUB = '99999999-0000-4000-8000-000000000001';
const site = { calls: [], packages: 0, state: () => 'invited', answered: [], drop: () => false };
const uuid = (n) => '11111111-2222-4333-8444-' + String(n).padStart(12, '0');
const request = async ({ method, path: p, body }) => {
  const b = body ? JSON.parse(new TextDecoder().decode(body)) : null;
  site.calls.push({ method, p, b });
  const data = p.endsWith('/subcontractors') ? { subcontractors: [{ uuid: SUB, company: 'Drywall Inc', trades: '09', contacts: ['a', 'b', 'c'].map((x) => ({ name: 'Contact ' + x.toUpperCase(), email: x + '@drywall.example' })) }] }
    : p === PATH ? { package: { uuid: uuid(++site.packages), title: b.title, pkg: b.pkg, due: b.due, opens: b.opens || null, status: 'open' } }
      : p.endsWith('/invite') ? { results: b.invitees.filter((i) => !site.drop(i.email)).map((i) => ({ email: i.email, state: site.state(i.email) })) }
        : { package: { uuid: p.split('/').at(-1), pkg: '09', status: 'open' }, sealed: false, sealed_until: null, bids: [], invitations: site.answered.map((answered) => ({ answered })) };
  return { status: 200, json: { status: 'success', data }, headers: {} };
};
globalThis.window = { innerHeight: 1000, addEventListener() {}, location: { origin: '' }, cadcraftDesktop: { cloud: { request } } };
const posts = () => site.calls.filter((c) => c.method === 'POST');
const invited = () => posts().filter((c) => c.p.endsWith('/invite')).map((c) => c.b.invitees);

const M = await load('model.js'), Lv = await load('level.js'), Bs = await load('bidsend.js');
const { mountDialogs } = await load('dialogs-ui.js');
const { createLive } = await load('live.js');

const job = () => {
  const t = new M.Takeoff();
  t.addItem({ name: 'Paint', type: 'fixed', unit: 'SF', qty: 100, mat: 5000, lab: 12000, csi: '09 91 23' });
  return t;
};
/** The leveling dialog, and the Send for bids dialog of package 09 opened from it. */
const openLevel = async (t) => {
  const root = new Node('div');
  mountDialogs({ model: t, files: [], status() {}, settings: {}, sheetLabel: () => 'A-101', host: { download() {} }, setActive() {}, root, TYPE_ICONS: {} }).levelDialog();
  await settle();
  return { root, d: root.kids[0] };
};
const openSend = async (t) => {
  Object.assign(site, { calls: [], state: () => 'invited', drop: () => false });
  const { root, d } = await openLevel(t);
  find(d, 'lvlSend', '09').click();
  await settle();
  const s = root.kids[1];
  return { d, s, people: find(s, 'bidPeople'), msg: () => find(s, 'bidMsg').textContent, button: find(s, 'bidSend'), pick: (email) => find(s, 'bidPick', email),
    send: async () => { find(s, 'bidSend').click(); await settle(); }, close: async () => { s.close(); await settle(); } };
};
const list = (from, n) => Array.from({ length: n }, (_, i) => `Sub ${from + i} <sub${from + i}@bid.example>`).join('\n');
const sentTo = (d) => all(d).filter((n) => 'lvlReq' in n.dataset).map((n) => n.textContent.split(' Due ')[0]);

// ---- more than 60 people ----
{
  const t = job(), w = await openSend(t), typed = list(1, 75);
  w.people.value = typed;
  await w.send();
  eq(posts().length, 0, '75 people: nothing is saved on the site and nobody is invited');
  eq([w.people.value, w.people.disabled], [typed, false], 'the box keeps all 75');
  ok(w.msg().includes('75') && w.msg().includes('60') && w.msg().includes('15') && w.msg().includes('Nothing was sent'), 'the dialog says how many there are, how many can go and how many to take out', w.msg());
  eq(t.state.bidreqs, undefined, 'the takeoff has no package recorded as sent');

  w.people.value = list(1, 61);
  await w.send();
  ok(!posts().length && w.msg().includes('61'), '61 is one too many', w.msg());
  w.people.value = list(1, 58);
  for (const x of ['a', 'b', 'c']) { const cb = w.pick(x + '@drywall.example'); cb.checked = true; cb.fire('change'); }
  await w.send();
  ok(!posts().length && w.msg().includes('61'), '58 typed and 3 ticked are 61 as well', w.msg());
  const cb = w.pick('c@drywall.example'); cb.checked = false; cb.fire('change');
  await w.send();
  eq([invited().length, invited()[0]?.length, w.msg(), w.people.value, w.people.disabled, w.button.hidden], [1, 60, 'Invitations sent to 60 people.', '', false, false], '58 and 2 are 60: all of them are invited, the box is empty, and more people can be invited');

  w.people.value = list(59, 15);
  await w.send();
  eq([posts().filter((c) => c.p === PATH).length, invited().length, invited()[1]?.length], [1, 2, 15], 'a second round of 15 goes to the same package');
  eq([t.state.bidreqs.length, t.state.bidreqs[0].n], [1, 75], 'it is one package, sent to 60 + 15 = 75 people');
  ok(['bidTitle', 'bidProject', 'bidMessage', 'bidDue', 'bidSeal', 'bidOpens'].every((k) => find(w.s, k).disabled), 'what the site has saved with the package cannot be typed over');
  await w.close();
  eq(sentTo(w.d), ['Sent to 75 people.'], 'and so says the line under the package');
}

// ---- people the site did not invite ----
{
  const t = job(), w = await openSend(t);
  const states = { ok: 'invited', twice: 'already', no: 'optout', typo: 'invalid', 'a.limit': 'limit', busy: 'busy', down: 'failed' };
  site.state = (email) => states[email.split('@')[0]] || (email.startsWith('b@') ? 'limit' : 'invited');
  site.drop = (email) => email.startsWith('lost@');
  for (const x of ['a', 'b']) { const cb = w.pick(x + '@drywall.example'); cb.checked = true; cb.fire('change'); }
  w.people.value = 'ok@x.example, twice@x.example; no@x.example\nTy Po <typo@x.example>\n"Doe, Jane" <a.limit@x.example>\nbusy@x.example\ndown@x.example\nLost One <lost@x.example>';
  await w.send();
  eq(w.people.value.split('\n'), ['Ty Po <typo@x.example>', '"Doe, Jane" <a.limit@x.example>', 'busy@x.example', 'down@x.example', 'Lost One <lost@x.example>'], 'whoever was not invited and can be is still in the box');
  eq([w.pick('a@drywall.example').checked, w.pick('b@drywall.example').checked], [false, true], 'and still ticked in the list');
  ok(w.msg().startsWith('Invitations sent to 2 people. 1 already invited to this package. 1 asked not to get bid invitations') && w.msg().includes('2 skipped: the daily limit') && w.msg().includes('6 people'), 'the dialog says why, and that 6 are still there', w.msg());
  eq(t.state.bidreqs[0].n, 2, 'the package was sent to 2 people');
  site.state = () => 'invited'; site.drop = () => false;
  await w.send();
  eq([invited()[1]?.map((p) => p.email), invited()[1]?.[1]?.name, w.people.value, t.state.bidreqs[0].n], [['typo@x.example', 'a.limit@x.example', 'busy@x.example', 'down@x.example', 'lost@x.example', 'b@drywall.example'], 'Doe, Jane', '', 8], 'sent again: just those 6, 2 + 6 = 8 in all');
  eq(invited()[1]?.at(-1)?.subcontractor, SUB, 'the ticked one still with its record');
}

// ---- a handed-over takeoff is read only: what was sent could not be kept ----
{
  const t = job();
  t.state.handover = { by: 'Pat', at: new Date().toISOString() };
  const w = await openSend(t);
  w.people.value = list(1, 2);
  await w.send();
  ok(!posts().length && w.msg().includes('handed over'), 'nothing is sent from it', w.msg());
}

// ---- Undo and Redo ----
{
  const t = job(), paint = t.state.items[0].id;
  t.updateItem(paint, { qty: 200 });
  t.updateItem(paint, { qty: 300 });
  t.undo();
  const w = await openSend(t), before = t.version;
  w.people.value = list(1, 3);
  await w.send();
  await w.close();
  const sent = JSON.stringify(t.state.bidreqs), qty = () => t.item(paint)?.qty;
  ok(t.state.bidreqs.length === 1 && t.version > before && t.dirty, 'a sent package is recorded, and the takeoff has something to save');
  eq([t.undo(), qty(), JSON.stringify(t.state.bidreqs)], [I18N.t('undo.item.edit'), 100, sent], 'Undo takes back the edit before it; the package stays sent');
  eq([t.redo(), qty(), t.redo(), qty(), t.redo(), JSON.stringify(t.state.bidreqs)], [I18N.t('undo.item.edit'), 200, I18N.t('undo.item.edit'), 300, null, sent], 'Redo goes as far as it could before the package was sent');
  t.updateItem(paint, { qty: 400 });
  const { d } = await openLevel(t);
  eq([sentTo(d), !!find(d, 'lvlGet', '09')], [['Sent to 3 people.'], true], 'the dialog still has the line and Get prices');

  Lv.addRequest(t, { ...t.state.bidreqs[0], n: 9 });
  Lv.addRequest(t, { uuid: uuid(999), pkg: '09', title: 'Second', at: '', due: '', opens: '', n: 1 });
  const both = JSON.stringify(t.state.bidreqs);
  eq(t.state.bidreqs.map((r) => r.n), [9, 1], 'more people on the first package, and a second one');
  let steps = 0;
  while (t.undo()) { steps++; eq(JSON.stringify(t.state.bidreqs), both, 'all the way back: both are known after step ' + steps); }
  eq([steps, t.state.items.length], [4, 0], 'four edits were taken back: the item and 200, 300, 400');
  while (t.redo()) eq(JSON.stringify(t.state.bidreqs), both, 'and all the way forward');
  eq(qty(), 400, 'to the last edit');
  const r = M.readProject(JSON.parse(JSON.stringify(t.toJSON())));
  eq(JSON.stringify(r.state.bidreqs), both, 'saved and opened again: both are there');
  eq(Lv.addRequest(t, { uuid: 'nope', pkg: '09' }), false, 'what is not a package of the site is not recorded');
}

// ---- in a live session the others learn of it, and nobody's Undo takes it back ----
{
  const t = job(), there = new M.Takeoff(JSON.parse(JSON.stringify(t.state))), paint = t.state.items[0].id;
  const live = createLive(t), other = createLive(there);
  const client = { c: 1, undoStack: [], redoStack: [], pending: [], on() {}, canUndo() { return this.undoStack.length > 0; }, canRedo: () => false,
    localChange(step) { this.undoStack.push(step); other.apply(step.ops); },
    undo() { const e = this.undoStack.pop(); if (!e) return false; live.apply(e.inverse); other.apply(e.inverse); return true; } };
  live.bind(client);
  t.updateItem(paint, { qty: 200 });
  Lv.addRequest(t, { uuid: uuid(7), pkg: '09', title: 'Live', at: '', due: '', opens: '', n: 4 });
  const sent = JSON.stringify(t.state.bidreqs);
  eq([t.state.bidreqs?.length, JSON.stringify(there.state.bidreqs)], [1, sent], 'the others have the package');
  eq([t.undo(), t.item(paint).qty, there.item(paint).qty], [I18N.t('undo.item.edit'), 100, 100], 'Undo takes back the edit before it, for everyone');
  eq([t.undo(), JSON.stringify(t.state.bidreqs), JSON.stringify(there.state.bidreqs)], [null, sent, sent], 'the package stays sent, for everyone');
  live.unbind();
  t.updateItem(paint, { qty: 300 });
  Lv.addRequest(t, { uuid: uuid(8), pkg: '09', title: 'After', at: '', due: '', opens: '', n: 1 });
  eq([t.undo(), t.state.bidreqs?.length, there.state.bidreqs?.length], [I18N.t('undo.item.edit'), 2, 1], 'after the session it is as before it');
}

// ---- the words of Get prices ----
{
  const t = job();
  Lv.addRequest(t, { uuid: uuid(5), pkg: '09', title: 'Paint', at: '', due: '', opens: '', n: 3 });
  const says = async (answered) => {
    site.answered = answered;
    const { d } = await openLevel(t);
    find(d, 'lvlGet', '09').click();
    await settle();
    return find(d, 'lvlMsg').textContent;
  };
  eq(await says([true, true, true]), 'Nothing new.', 'everybody has answered');
  eq(await says([true, false, true]), 'Nothing new yet; 1 person has not answered.', 'one has not');
  eq(await says([false, false, true]), 'Nothing new yet; 2 people have not answered.', 'two have not');
}

// ---- a person written back as they would be typed ----
for (const p of [{ email: 'a@b.example', name: '' }, { email: 'a@b.example', name: 'Sam Sub' }, { email: 'a@b.example', name: 'Doe, Jane; Estimating' }]) {
  eq(Bs.parseInvitees(Bs.inviteeText?.(p)), { people: [p], bad: [] }, 'reads back the same: ' + (p.name || p.email));
}

eq(Bs.parseInvitees(Bs.inviteeText?.({ email: 'a@b.example', name: 'Bob "Doe, Jr" Smith' })), { people: [{ email: 'a@b.example', name: 'Bob Doe, Jr Smith' }], bad: [] }, 'quotes inside such a name are left out, so the line still reads');

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
