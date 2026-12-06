// Parent area: weekly goals, personal words (picture + recording), adventure
// settings, voice & sound, the character's look, journal and history, a weekly
// summary and an export for the speech therapist. All data stays on this device.

import { applyVolumes } from '../core/audio';
import { hebrewVoices, speak, stopSpeech } from '../core/speech';
import { setPaused } from '../core/game';
import {
  defaultSettings, delMedia, forgetMediaUrl, MARK_LABELS, mediaUrl, putMedia, store, uid,
  type Familiarity, type LogEntry, type Mark, type SaveData, type Word, type WorldId,
} from '../core/storage';
import { eliyaSVG } from '../art/characters';
import { artFor } from '../scenes/common';

const WORLD_NAMES: Record<WorldId | 'home', string> = {
  jungle: 'ג׳ונגל הריקודים', farm: 'חוות החיות', cars: 'עיר המכוניות', kitchen: 'המטבח הקסום',
  feelings: 'ממלכת הרגשות', music: 'אי המוזיקה', home: 'הבית של אליה',
};
const PLAYABLE: WorldId[] = ['jungle', 'farm', 'cars'];
const FAM: Record<Familiarity, string> = { new: 'חדשה', emerging: 'מתחילה להופיע', known: 'מוכרת ושימושית' };

let root: HTMLElement | null = null;

/** In-page confirm/notice (sandboxed viewers block alert/confirm). */
function ask(msg: string, okText = 'אישור', cancelText: string | null = 'ביטול'): Promise<boolean> {
  return new Promise((res) => {
    const d = document.createElement('div');
    d.className = 'pdialog';
    d.innerHTML = `<div class="box"><p>${esc(msg)}</p><div class="row"><button class="pbtn primary" data-ok>${okText}</button>${cancelText ? `<button class="pbtn" data-no>${cancelText}</button>` : ''}</div></div>`;
    (root ?? document.body).appendChild(d);
    const done = (v: boolean) => { d.remove(); res(v); };
    d.querySelector<HTMLElement>('[data-ok]')!.onclick = () => done(true);
    d.querySelector<HTMLElement>('[data-no]')?.addEventListener('click', () => done(false));
  });
}
const notify = (msg: string) => ask(msg, 'הבנתי', null);
let onCloseFn: () => void = () => {};
let tab = 'summary';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit' });
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });

export function openParentArea(onClose: () => void): void {
  onCloseFn = onClose;
  setPaused(true);
  stopSpeech();
  if (!root) {
    root = document.createElement('div');
    root.id = 'parent';
    document.body.appendChild(root);
  }
  root.hidden = false;
  render();
}

function close() {
  if (!root) return;
  stopRecording();
  root.hidden = true;
  setPaused(false);
  onCloseFn();
}

const TABS: [string, string][] = [
  ['summary', 'סיכום ודוח'], ['words', 'מילים לתרגול'], ['adventure', 'הרפתקה ומטרות'], ['journal', 'יומן ותיעוד'],
  ['sound', 'קול וצלילים'], ['look', 'הדמות'], ['guide', 'מדריך להורה'], ['data', 'נתונים'],
];

function render() {
  if (!root) return;
  const s = store.settings;
  root.innerHTML = `
    <header>
      <h1>אזור ההורים <small>· ${esc(s.childName)} בארץ הקסמים</small></h1>
      <button class="pbtn primary" data-act="close">חזרה למשחק</button>
    </header>
    <nav>${TABS.map(([id, label]) => `<button class="${tab === id ? 'on' : ''}" data-tab="${id}">${label}</button>`).join('')}</nav>
    <main>${({ summary, words, adventure, journal, sound, look, guide, data } as Record<string, () => string>)[tab]()}</main>
    <div id="print-area"></div>`;
  root.querySelector<HTMLElement>('[data-act=close]')!.onclick = close;
  root.querySelectorAll<HTMLButtonElement>('nav button').forEach((b) => (b.onclick = () => { tab = b.dataset.tab!; render(); }));
  bind[tab]?.();
}

// ---------------- stats ----------------

function weekLogs(days = 7): LogEntry[] {
  const since = Date.now() - days * 864e5;
  return store.data.logs.filter((l) => new Date(l.t).getTime() >= since);
}

function stats(days = 7) {
  const since = Date.now() - days * 864e5;
  const sessions = store.data.sessions.filter((x) => new Date(x.start).getTime() >= since);
  const minutes = sessions.reduce((m, x) => m + (x.end ? (new Date(x.end).getTime() - new Date(x.start).getTime()) / 60000 : 0), 0);
  const logs = weekLogs(days);
  const byMark: Record<Mark, number> = { chose: 0, tried: 0, independent: 0, combo: 0, modeled: 0, declined: 0 };
  const byWord = new Map<string, Record<Mark, number>>();
  for (const l of logs) {
    byMark[l.mark]++;
    if (!l.word) continue;
    if (!byWord.has(l.word)) byWord.set(l.word, { chose: 0, tried: 0, independent: 0, combo: 0, modeled: 0, declined: 0 });
    byWord.get(l.word)![l.mark]++;
  }
  const notes = store.data.notes.filter((n) => new Date(n.t).getTime() >= since);
  return { sessions, minutes, logs, byMark, byWord, notes, realTasks: sessions.reduce((a, x) => a + x.realTasks, 0) };
}

function summary(): string {
  const st = stats();
  const s = store.settings;
  const wordRows = [...st.byWord.entries()].sort((a, b) => sum(b[1]) - sum(a[1])).map(([w, m]) =>
    `<tr><td><b>${esc(w)}</b></td>${(Object.keys(MARK_LABELS) as Mark[]).map((k) => `<td>${m[k] || ''}</td>`).join('')}</tr>`).join('');
  return `
  <section class="cards">
    <div class="card stat"><div class="n">${st.sessions.length}</div><div>הרפתקאות השבוע</div></div>
    <div class="card stat"><div class="n">${Math.round(st.minutes)}</div><div>דקות משחק משותף</div></div>
    <div class="card stat"><div class="n">${st.byMark.independent + st.byMark.combo}</div><div>שימוש עצמאי במילים / צירופים</div></div>
    <div class="card stat"><div class="n">${st.byMark.modeled + st.byMark.tried}</div><div>ניסיונות ואמירה אחרי הדגמה</div></div>
    <div class="card stat"><div class="n">${st.realTasks}</div><div>משימות בעולם האמיתי</div></div>
  </section>
  <section class="card">
    <h2>מטרות השבוע</h2>
    <ul>${s.weeklyGoals.filter(Boolean).map((g) => `<li>${esc(g)}</li>`).join('') || '<li class="muted">לא הוגדרו מטרות – אפשר להגדיר בלשונית "הרפתקה ומטרות".</li>'}</ul>
  </section>
  <section class="card">
    <h2>תגובות ויוזמות תקשורתיות – 7 ימים אחרונים</h2>
    <p class="muted">הנתונים מבוססים על הסימון הידני שלכם בזמן המשחק. "אמר לבד" מופרד מ"אחרי הדגמה". זה תיעוד ביתי בלבד ואינו אבחון.</p>
    <div class="bars">${(Object.keys(MARK_LABELS) as Mark[]).map((k) => {
      const max = Math.max(1, ...Object.values(st.byMark));
      return `<div class="bar"><span class="lbl">${MARK_LABELS[k]}</span><span class="track"><span class="fill m-${k}" style="width:${(st.byMark[k] / max) * 100}%"></span></span><span class="num">${st.byMark[k]}</span></div>`;
    }).join('')}</div>
    ${wordRows ? `<table class="tbl"><thead><tr><th>מילה</th>${(Object.keys(MARK_LABELS) as Mark[]).map((k) => `<th>${MARK_LABELS[k]}</th>`).join('')}</tr></thead><tbody>${wordRows}</tbody></table>` : '<p class="muted">עדיין אין סימונים השבוע. במצב משחק משותף מופיעים כפתורי סימון בראש המסך בכל פעם שהמשחק מחכה לתגובה.</p>'}
  </section>
  <section class="card">
    <h2>ייצוא לקלינאית התקשורת</h2>
    <p>דוח קצר עם מטרות השבוע, המילים בתרגול, סיכום התגובות, ההערות שלכם וההיסטוריה. הקובץ נשמר אצלכם – שום דבר לא נשלח אוטומטית.</p>
    <div class="row">
      <button class="pbtn primary" data-act="export-html">הורדת דוח (HTML)</button>
      <button class="pbtn" data-act="print">הדפסה / שמירה כ‑PDF</button>
      <button class="pbtn" data-act="export-csv">הורדת יומן תגובות (CSV)</button>
      <button class="pbtn" data-act="copy">העתקת הסיכום (להדבקה בהודעה)</button>
    </div>
    <p class="muted">אם ההורדה לא עובדת בחלון הזה – השתמשו בהעתקה והדביקו בהודעה או במייל לקלינאית.</p>
  </section>`;
}
const sum = (m: Record<Mark, number>) => Object.values(m).reduce((a, b) => a + b, 0);

function reportHTML(): string {
  const st = stats();
  const s = store.settings;
  const name = esc(s.childName);
  const marks = Object.keys(MARK_LABELS) as Mark[];
  return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>סיכום שבועי – ${name}</title>
  <style>body{font-family:Arial,sans-serif;max-width:900px;margin:30px auto;color:#222;line-height:1.5}h1{color:#5b3fc4}h2{border-bottom:2px solid #e4dcff;padding-bottom:4px;margin-top:28px}
  table{border-collapse:collapse;width:100%;font-size:14px}td,th{border:1px solid #ddd;padding:6px;text-align:center}th{background:#f4f0ff}td:first-child{text-align:right}.muted{color:#777;font-size:13px}</style></head><body>
  <h1>סיכום שבועי – ${name}</h1>
  <p>תקופה: ${fmtDate(new Date(Date.now() - 7 * 864e5).toISOString())} – ${fmtDate(new Date().toISOString())}. הופק מתוך "${name} בארץ הקסמים".</p>
  <p class="muted">תיעוד ביתי של ההורים לצורך שיתוף עם קלינאית התקשורת. אינו כלי אבחון. הסימונים נעשים ידנית על ידי ההורה; אין זיהוי דיבור אוטומטי.</p>
  <h2>מטרות השבוע</h2><ul>${s.weeklyGoals.filter(Boolean).map((g) => `<li>${esc(g)}</li>`).join('') || '<li>לא הוגדרו</li>'}</ul>
  <h2>היקף משחק</h2><ul><li>הרפתקאות: ${st.sessions.length}</li><li>דקות משחק משותף (בקירוב): ${Math.round(st.minutes)}</li><li>משימות בעולם האמיתי: ${st.realTasks}</li>
  <li>רמת מורכבות שפה שנבחרה: ${['', 'מילה אחת', 'צירוף של שתי מילים', 'משפט קצר'][s.level]}</li></ul>
  <h2>סיכום תגובות</h2><table><tr>${marks.map((m) => `<th>${MARK_LABELS[m]}</th>`).join('')}</tr><tr>${marks.map((m) => `<td>${st.byMark[m]}</td>`).join('')}</tr></table>
  <h2>לפי מילה</h2>${st.byWord.size ? `<table><tr><th>מילה</th>${marks.map((m) => `<th>${MARK_LABELS[m]}</th>`).join('')}</tr>${[...st.byWord.entries()].map(([w, m]) => `<tr><td>${esc(w)}</td>${marks.map((k) => `<td>${m[k] || ''}</td>`).join('')}</tr>`).join('')}</table>` : '<p>אין סימונים בתקופה זו.</p>'}
  <h2>מילים בתרגול כעת</h2><table><tr><th>מילה</th><th>צירוף</th><th>משפט</th><th>היכרות</th><th>תרגול אחרון</th><th>מטרה</th></tr>
  ${store.data.words.filter((w) => w.active).map((w) => `<tr><td>${esc(w.text)}</td><td>${esc(w.phrase)}</td><td>${esc(w.sentence)}</td><td>${FAM[w.familiarity]}</td><td>${w.lastPracticed ? fmtDate(w.lastPracticed) : '—'}</td><td>${esc(w.goal || '')}</td></tr>`).join('')}</table>
  <h2>הערות ההורים</h2>${st.notes.length ? `<ul>${st.notes.map((n) => `<li><b>${fmtDate(n.t)}:</b> ${esc(n.text)}</li>`).join('')}</ul>` : '<p>אין הערות.</p>'}
  <h2>היסטוריית הרפתקאות</h2><table><tr><th>תאריך</th><th>עולם</th><th>פעילויות</th><th>משימות בבית</th></tr>
  ${st.sessions.map((x) => `<tr><td>${fmtDate(x.start)} ${fmtTime(x.start)}</td><td>${WORLD_NAMES[x.world]}</td><td>${x.activities.length}</td><td>${x.realTasks}</td></tr>`).join('')}</table>
  </body></html>`;
}

function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

function csv(): string {
  const rows = [['תאריך', 'שעה', 'עולם', 'פעילות', 'מילה', 'סימון']];
  for (const l of store.data.logs) rows.push([fmtDate(l.t), fmtTime(l.t), WORLD_NAMES[l.world], l.activity, l.word, MARK_LABELS[l.mark]]);
  return '﻿' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
}

// ---------------- words ----------------

function words(): string {
  const ws = store.data.words;
  const active = ws.filter((w) => w.active).length;
  return `
  <section class="card">
    <h2>מילים לתרגול</h2>
    <p>מומלץ להתמקד בקבוצה קטנה (3–6 מילים) ולחזור עליהן בהקשרים שונים. מילים "בתרגול" משתלבות אוטומטית בעולמות (הפתעת מילים, ובחווה – החיות שבתרגול מופיעות ראשונות).
    כרגע בתרגול: <b>${active}</b>${active > 6 ? ' <span class="warn">– זה הרבה; כדאי לצמצם.</span>' : ''}.</p>
    <button class="pbtn primary" data-act="add-word">+ הוספת מילה</button>
  </section>
  <section class="words">${ws.map(wordCard).join('')}</section>`;
}

function wordCard(w: Word): string {
  return `<div class="card word ${w.active ? 'active' : ''}" data-id="${w.id}">
    <div class="wimg" data-img="${w.id}">${w.image?.startsWith('idb:') ? '' : artFor(w.image)}</div>
    <div class="wbody">
      <label class="switch"><input type="checkbox" data-f="active" ${w.active ? 'checked' : ''}> בתרגול עכשיו</label>
      <div class="grid2">
        <label>מילה<input data-f="text" value="${esc(w.text)}"></label>
        <label>קטגוריה<input data-f="category" value="${esc(w.category)}"></label>
        <label>צירוף קצר (רמה 2)<input data-f="phrase" value="${esc(w.phrase)}"></label>
        <label>משפט (רמה 3)<input data-f="sentence" value="${esc(w.sentence)}"></label>
        <label>פעולה קשורה<input data-f="action" value="${esc(w.action)}"></label>
        <label>רמת היכרות<select data-f="familiarity">${(Object.keys(FAM) as Familiarity[]).map((f) => `<option value="${f}" ${w.familiarity === f ? 'selected' : ''}>${FAM[f]}</option>`).join('')}</select></label>
        <label class="wide">מטרת תרגול (מהקלינאית)<input data-f="goal" value="${esc(w.goal)}" placeholder="למשל: לבקש באמצעות המילה"></label>
      </div>
      <div class="row small">
        <span class="muted">תרגול אחרון: ${w.lastPracticed ? fmtDate(w.lastPracticed) : 'עדיין לא'}</span>
        <label class="pbtn file">תמונה<input type="file" accept="image/*" data-act="img"></label>
        ${w.image?.startsWith('idb:') ? '<button class="pbtn" data-act="img-clear">הסרת תמונה</button>' : ''}
        <button class="pbtn" data-act="rec">${w.audio ? 'הקלטה מחדש' : 'הקלטת המילה בקול שלכם'}</button>
        ${w.audio ? '<button class="pbtn" data-act="rec-play">השמעה</button><button class="pbtn" data-act="rec-clear">מחיקת הקלטה</button>' : ''}
        <button class="pbtn" data-act="say">השמעת קול המשחק</button>
        <button class="pbtn danger" data-act="del">מחיקה</button>
      </div>
    </div>
  </div>`;
}

let recorder: MediaRecorder | null = null;
let recStream: MediaStream | null = null;
function stopRecording() {
  try { recorder?.stop(); } catch { /* */ }
  recStream?.getTracks().forEach((t) => t.stop());
  recorder = null; recStream = null;
}

function bindWords() {
  root!.querySelector<HTMLElement>('[data-act=add-word]')!.onclick = () => {
    store.update((d) => d.words.unshift({ id: uid('w'), text: 'מילה חדשה', phrase: '', sentence: '', category: 'אישי', action: '', image: null, audio: null, familiarity: 'new', lastPracticed: null, goal: '', active: true }));
    render();
  };
  root!.querySelectorAll<HTMLElement>('.word').forEach((card) => {
    const id = card.dataset.id!;
    const w = () => store.data.words.find((x) => x.id === id)!;
    card.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-f]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const f = inp.dataset.f as keyof Word;
        store.update(() => { (w() as unknown as Record<string, unknown>)[f] = inp instanceof HTMLInputElement && inp.type === 'checkbox' ? inp.checked : inp.value; });
        if (f === 'active') render();
      });
    });
    const imgBox = card.querySelector<HTMLElement>('[data-img]')!;
    if (w().image?.startsWith('idb:')) void mediaUrl(w().image).then((u) => { if (u) imgBox.innerHTML = `<img src="${u}" alt="">`; });
    card.querySelector<HTMLInputElement>('[data-act=img]')!.addEventListener('change', async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const blob = await shrinkImage(file);
      const key = 'img-' + id + '-' + Date.now();
      await putMedia(key, blob);
      const old = w().image;
      if (old?.startsWith('idb:')) { forgetMediaUrl(old); await delMedia(old.slice(4)); }
      store.update(() => { w().image = 'idb:' + key; });
      render();
    });
    const act = (a: string, fn: () => void) => { const b = card.querySelector<HTMLElement>(`[data-act=${a}]`); if (b) b.onclick = fn; };
    act('img-clear', async () => { const old = w().image!; forgetMediaUrl(old); await delMedia(old.slice(4)); store.update(() => { w().image = null; }); render(); });
    act('say', () => { void speak(w().text, { audioRef: w().audio }); });
    act('rec-play', () => { void speak(w().text, { audioRef: w().audio }); });
    act('rec-clear', async () => { const old = w().audio!; forgetMediaUrl(old); await delMedia(old.slice(4)); store.update(() => { w().audio = null; }); render(); });
    act('del', async () => {
      if (!(await ask(`למחוק את המילה "${w().text}"?`))) return;
      const x = w();
      for (const ref of [x.image, x.audio]) if (ref?.startsWith('idb:')) await delMedia(ref.slice(4));
      store.update((d) => { d.words = d.words.filter((y) => y.id !== id); });
      render();
    });
    act('rec', async () => {
      const btn = card.querySelector<HTMLButtonElement>('[data-act=rec]')!;
      if (recorder) { stopRecording(); return; }
      try {
        recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        void notify('אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן (או לפתוח את המשחק ישירות בדפדפן), או להשתמש בקול המשחק.');
        return;
      }
      const chunks: Blob[] = [];
      recorder = new MediaRecorder(recStream);
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: recorder?.mimeType || 'audio/webm' });
        recStream?.getTracks().forEach((t) => t.stop());
        recorder = null; recStream = null;
        if (blob.size < 500) { render(); return; }
        const key = 'aud-' + id + '-' + Date.now();
        await putMedia(key, blob);
        const old = w().audio;
        if (old?.startsWith('idb:')) { forgetMediaUrl(old); await delMedia(old.slice(4)); }
        store.update(() => { w().audio = 'idb:' + key; });
        render();
      };
      recorder.start();
      btn.textContent = 'עצירת הקלטה';
      btn.classList.add('recording');
      setTimeout(() => { if (recorder) stopRecording(); }, 6000);
    });
  });
}

async function shrinkImage(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const max = 640;
    const r = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b ?? file), 'image/jpeg', 0.85));
  } catch {
    return file;
  }
}

// ---------------- adventure & goals ----------------

function adventure(): string {
  const s = store.settings;
  return `
  <section class="card">
    <h2>מטרות שבועיות</h2>
    <p class="muted">שורה לכל מטרה. מומלץ לקבוע יחד עם הקלינאית. המטרות מופיעות בסיכום ובדוח.</p>
    <textarea data-s="weeklyGoals" rows="4">${esc(s.weeklyGoals.join('\n'))}</textarea>
  </section>
  <section class="card">
    <h2>רמת מורכבות השפה</h2>
    <p class="muted">כך הדמות מדגימה. לא עולים רמה אוטומטית – אתם והקלינאית מחליטים.</p>
    <div class="radios">
      ${[[1, 'מילה אחת', '"כלב!"'], [2, 'צירוף של שתי מילים', '"כלב רץ!"'], [3, 'משפט קצר', '"הכלב רץ מהר!"']].map(([v, t, ex]) =>
        `<label class="radio ${s.level === v ? 'on' : ''}"><input type="radio" name="level" value="${v}" ${s.level === v ? 'checked' : ''}><b>${t}</b><span>${ex}</span></label>`).join('')}
    </div>
  </section>
  <section class="card grid2">
    <label>פעילויות בכל הרפתקה<select data-s="activitiesPerAdventure">${[1, 2, 3].map((n) => `<option ${s.activitiesPerAdventure === n ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <span class="muted">3 פעילויות ≈ 8–10 דקות. אפשר תמיד לעצור.</span></label>
    <label>משימות בכל פעילות<select data-s="roundsPerActivity">${[2, 3, 4, 5, 6].map((n) => `<option ${s.roundsPerActivity === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>זמן המתנה לתגובה לפני הזמנה חוזרת (שניות)<select data-s="waitSeconds">${[4, 6, 8, 10, 15].map((n) => `<option ${s.waitSeconds === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="switch"><input type="checkbox" data-s="coPlay" ${s.coPlay ? 'checked' : ''}> מצב משחק משותף (טיפים להורה + כפתורי סימון)</label>
    <label class="switch"><input type="checkbox" data-s="realTasks" ${s.realTasks ? 'checked' : ''}> משימות בעולם האמיתי בין הפעילויות</label>
  </section>
  <section class="card">
    <h2>עולמות במפה</h2>
    <div class="row">${(Object.keys(WORLD_NAMES) as WorldId[]).map((w) => `<label class="switch"><input type="checkbox" data-world="${w}" ${s.worlds[w] ? 'checked' : ''}> ${WORLD_NAMES[w]}${PLAYABLE.includes(w) ? '' : ' <span class="muted">(בקרוב)</span>'}</label>`).join('')}</div>
  </section>`;
}

function bindSettings() {
  root!.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[data-s]').forEach((inp) => {
    const ev = inp instanceof HTMLInputElement && inp.type === 'range' ? 'input' : 'change';
    inp.addEventListener(ev, () => {
      const k = inp.dataset.s as keyof typeof store.settings;
      store.update((d) => {
        const st = d.settings as unknown as Record<string, unknown>;
        if (inp instanceof HTMLInputElement && inp.type === 'checkbox') st[k] = inp.checked;
        else if (k === 'weeklyGoals') st[k] = inp.value.split('\n').map((x) => x.trim()).filter(Boolean);
        else if (inp instanceof HTMLInputElement && (inp.type === 'range' || inp.type === 'number')) st[k] = Number(inp.value);
        else if (inp instanceof HTMLSelectElement && /^\d/.test(inp.value)) st[k] = Number(inp.value);
        else st[k] = inp.value;
      });
      applyVolumes();
      if (inp.dataset.rerender) render();
    });
  });
  root!.querySelectorAll<HTMLInputElement>('input[name=level]').forEach((r) => r.addEventListener('change', () => { store.update((d) => { d.settings.level = Number(r.value) as 1 | 2 | 3; }); render(); }));
  root!.querySelectorAll<HTMLInputElement>('[data-world]').forEach((c) => c.addEventListener('change', () => { store.update((d) => { d.settings.worlds[c.dataset.world as WorldId] = c.checked; }); }));
}

// ---------------- journal ----------------

function journal(): string {
  const sessions = store.data.sessions.slice().reverse().slice(0, 40);
  const logs = store.data.logs.slice().reverse().slice(0, 60);
  return `
  <section class="card">
    <h2>הערה חופשית</h2>
    <p class="muted">מה שמתם לב? יוזמה, מילה חדשה, מצב רוח, מה עבד ומה פחות. ההערות נכנסות לדוח.</p>
    <textarea id="note" rows="3" placeholder="למשל: היום ביקש 'עוד' לבד שלוש פעמים בריקוד"></textarea>
    <div class="row"><button class="pbtn primary" data-act="add-note">שמירת הערה</button></div>
    <ul class="notes">${store.data.notes.slice().reverse().map((n, i) => `<li><b>${fmtDate(n.t)} ${fmtTime(n.t)}</b> ${esc(n.text)} <button class="link" data-del-note="${store.data.notes.length - 1 - i}">מחיקה</button></li>`).join('')}</ul>
  </section>
  <section class="card">
    <h2>תיעוד ידני של תגובה</h2>
    <p class="muted">אפשר לתעד גם מחוץ למשחק – למשל מילה שנאמרה בארוחת ערב.</p>
    <div class="row">
      <input id="mword" placeholder="מילה / צירוף">
      <select id="mmark">${(Object.keys(MARK_LABELS) as Mark[]).map((m) => `<option value="${m}">${MARK_LABELS[m]}</option>`).join('')}</select>
      <button class="pbtn" data-act="add-mark">הוספה ליומן</button>
    </div>
  </section>
  <section class="card">
    <h2>היסטוריית הרפתקאות</h2>
    ${sessions.length ? `<table class="tbl"><thead><tr><th>מתי</th><th>עולם</th><th>פעילויות</th><th>משך</th><th>משימות בבית</th><th>מדבקות</th></tr></thead><tbody>
    ${sessions.map((x) => `<tr><td>${fmtDate(x.start)} ${fmtTime(x.start)}</td><td>${WORLD_NAMES[x.world]}</td><td>${x.activities.length}</td><td>${x.end ? Math.max(1, Math.round((new Date(x.end).getTime() - new Date(x.start).getTime()) / 60000)) + ' דק׳' : 'לא הושלם'}</td><td>${x.realTasks}</td><td>${x.stickers.length}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">עוד לא היו הרפתקאות.</p>'}
  </section>
  <section class="card">
    <h2>יומן תגובות אחרונות</h2>
    ${logs.length ? `<table class="tbl"><thead><tr><th>מתי</th><th>עולם</th><th>פעילות</th><th>מילה</th><th>סימון</th></tr></thead><tbody>
    ${logs.map((l) => `<tr><td>${fmtDate(l.t)} ${fmtTime(l.t)}</td><td>${WORLD_NAMES[l.world]}</td><td>${esc(l.activity)}</td><td>${esc(l.word)}</td><td><span class="chip m-${l.mark}">${MARK_LABELS[l.mark]}</span></td></tr>`).join('')}</tbody></table>` : '<p class="muted">אין עדיין רישומים.</p>'}
  </section>`;
}

function bindJournal() {
  root!.querySelector<HTMLElement>('[data-act=add-note]')!.onclick = () => {
    const t = (root!.querySelector('#note') as HTMLTextAreaElement).value.trim();
    if (!t) return;
    store.update((d) => d.notes.push({ t: new Date().toISOString(), text: t }));
    render();
  };
  root!.querySelectorAll<HTMLElement>('[data-del-note]').forEach((b) => (b.onclick = () => { store.update((d) => d.notes.splice(Number(b.dataset.delNote), 1)); render(); }));
  root!.querySelector<HTMLElement>('[data-act=add-mark]')!.onclick = () => {
    const w = (root!.querySelector('#mword') as HTMLInputElement).value.trim();
    const m = (root!.querySelector('#mmark') as HTMLSelectElement).value as Mark;
    store.update((d) => d.logs.push({ t: new Date().toISOString(), session: 'manual', world: 'home', activity: 'תיעוד ידני', word: w, mark: m }));
    render();
  };
}

// ---------------- sound ----------------

function sound(): string {
  const s = store.settings;
  const voices = hebrewVoices();
  return `
  <section class="card">
    <h2>קול הדמות</h2>
    ${voices.length ? '' : `<p class="warn">לא נמצא קול עברי במכשיר הזה. המשחק ימשיך לעבוד עם כתוביות, אבל מומלץ להתקין קול עברי:
      ב‑Windows: הגדרות ← זמן ושפה ← דיבור ← הוספת קולות ← עברית. ב‑Android: הגדרות ← נגישות ← המרת טקסט לדיבור ← Google ← עברית.
      ב‑iPhone/iPad: הגדרות ← נגישות ← תוכן מדובר ← קולות ← עברית. אחר כך רעננו את הדף. אפשר גם להקליט מילים בקול שלכם בלשונית "מילים".</p>`}
    <div class="grid2">
      <label>קול<select data-s="voiceName"><option value="">אוטומטי</option>${voices.map((v) => `<option ${s.voiceName === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
      <label>קצב דיבור: <b>${s.speechRate.toFixed(2)}</b><input type="range" min="0.6" max="1.1" step="0.05" value="${s.speechRate}" data-s="speechRate" data-rerender="1"></label>
      <label>עוצמת דיבור<input type="range" min="0" max="1" step="0.05" value="${s.voiceVolume}" data-s="voiceVolume"></label>
      <label class="switch"><input type="checkbox" data-s="subtitles" ${s.subtitles ? 'checked' : ''}> כתוביות על המסך (עוזר להורה)</label>
    </div>
    <div class="row"><button class="pbtn" data-act="test-voice">בדיקת קול</button></div>
  </section>
  <section class="card grid2">
    <label class="switch"><input type="checkbox" data-s="music" ${s.music ? 'checked' : ''}> מוזיקת רקע</label>
    <label>עוצמת מוזיקה<input type="range" min="0" max="1" step="0.05" value="${s.musicVolume}" data-s="musicVolume"></label>
    <label>עוצמת אפקטים<input type="range" min="0" max="1" step="0.05" value="${s.sfxVolume}" data-s="sfxVolume"></label>
    <p class="muted wide">המוזיקה יורדת אוטומטית בזמן שהדמות מדברת.</p>
  </section>`;
}

function bindSound() {
  bindSettings();
  root!.querySelector<HTMLElement>('[data-act=test-voice]')!.onclick = () => { void speak(`${store.settings.childName}, איזה כיף שבאת! בוא נקפוץ ביחד!`); };
}

// ---------------- look ----------------

function look(): string {
  const s = store.settings;
  const L = s.look;
  const sw = (key: keyof typeof L, colors: string[]) => `<div class="swatches">${colors.map((c) => `<button class="sw ${L[key] === c ? 'on' : ''}" style="background:${c}" data-look="${key}" data-v="${c}" aria-label="${c}"></button>`).join('')}<input type="color" value="${L[key]}" data-look="${key}"></div>`;
  return `
  <section class="card look">
    <div class="preview">${eliyaSVG(L)}</div>
    <div class="grid1">
      <label>שם הילד (הדמות פונה אליו בשמו)<input data-s="childName" value="${esc(s.childName)}" data-rerender="1"></label>
      <label>צבע עור${sw('skin', ['#ffe0c7', '#f2c29b', '#e0a77a', '#c68a5a', '#9a6440', '#6b4128'])}</label>
      <label>צבע שיער${sw('hair', ['#2b1a10', '#5a3825', '#8a5a2b', '#c98a4b', '#e8c26a', '#b5402a'])}</label>
      <label>סגנון שיער<div class="row">${(['short', 'curly', 'spiky'] as const).map((h) => `<button class="pbtn ${L.hairStyle === h ? 'primary' : ''}" data-look="hairStyle" data-v="${h}">${{ short: 'קצר', curly: 'מתולתל', spiky: 'קוצים' }[h]}</button>`).join('')}</div></label>
      <label>צבע עיניים${sw('eyes', ['#4a2d18', '#6b4a2a', '#3b6a8f', '#3f7a4a', '#1a1a1a'])}</label>
      <label>חולצה${sw('shirt', ['#ffc93c', '#ff4d4d', '#3fbf5f', '#2f7de1', '#b46cff', '#ff7ab0'])}</label>
      <label>מכנסיים${sw('shorts', ['#3d7bd9', '#2b2b33', '#8a5a2b', '#3fbf5f', '#ff8a1f'])}</label>
      <p class="muted">כשתהיה תמונה של ${esc(s.childName)}, אפשר להתאים כאן את הצבעים והתסרוקת כך שהדמות תדמה לו. התמונה עצמה לא נשמרת ולא נשלחת לשום מקום.</p>
    </div>
  </section>`;
}

function bindLook() {
  bindSettings();
  root!.querySelectorAll<HTMLElement>('[data-look]').forEach((el) => {
    const apply = (v: string) => { store.update((d) => { (d.settings.look as unknown as Record<string, string>)[el.dataset.look!] = v; }); render(); };
    if (el instanceof HTMLInputElement) el.addEventListener('change', () => apply(el.value));
    else el.onclick = () => apply(el.dataset.v!);
  });
}

// ---------------- guide & data ----------------

function guide(): string {
  return `
  <section class="card prose">
    <h2>איך משחקים יחד</h2>
    <ul>
      <li><b>שבו לידו.</b> המשחק בנוי למשחק משותף של 5–10 דקות. אפשר לעצור בכל רגע (כפתור ההשהיה).</li>
      <li><b>חכו.</b> כשהמשחק מחכה (החץ הירוק מהבהב), תנו כמה שניות של שקט. הרבה פעמים התגובה מגיעה אחרי ההמתנה.</li>
      <li><b>כל תגובה מתקבלת.</b> הצבעה, מבט, תנועה, צליל או מילה. אין "טעות" במשחק, ואין פרסים על הגייה נכונה.</li>
      <li><b>הדגימו – אל תדרשו.</b> אמרו את המילה בטבעיות ובשמחה. לא צריך לבקש "תגיד...".</li>
      <li><b>הרחיבו בצעד אחד.</b> אמר "כדור"? אמרו "כדור גדול!". אמר שתי מילים? הוסיפו עוד מילה.</li>
      <li><b>תנו לו לבחור ולהוביל.</b> אם הוא רוצה להישאר עם הכלב עוד קצת – זה בסדר גמור.</li>
      <li><b>סמנו בכפתורים שבראש המסך</b> מה קרה: בחר, ניסה, אמר לבד, צירוף, אחרי הדגמה, לא רצה. אחר כך לוחצים על החץ הירוק כדי להמשיך.</li>
    </ul>
    <h2>חשוב לדעת</h2>
    <ul>
      <li>המשחק אינו כלי אבחון ואינו תחליף לטיפול. מטרות התרגול נקבעות יחד עם קלינאית התקשורת.</li>
      <li>אין זיהוי דיבור אוטומטי ואין שיפוט של הגייה. אין תרגילי היגוי או פה‑לשון.</li>
      <li>המשחק לא מקליט את הילד. ההקלטות היחידות הן אלה שאתם מקליטים למילים, והן נשמרות רק במכשיר הזה.</li>
      <li>אין פרסומות, אין רכישות ואין שליחת מידע החוצה.</li>
    </ul>
  </section>`;
}

function data(): string {
  return `
  <section class="card">
    <h2>גיבוי ושחזור</h2>
    <p>כל הנתונים נשמרים רק בדפדפן הזה. כדי לעבור מכשיר – הורידו גיבוי וטענו אותו במכשיר השני (התמונות וההקלטות לא נכללות בגיבוי).</p>
    <div class="row">
      <button class="pbtn" data-act="backup">הורדת גיבוי</button>
      <label class="pbtn file">טעינת גיבוי<input type="file" accept="application/json" data-act="restore"></label>
    </div>
  </section>
  <section class="card">
    <h2>איפוס</h2>
    <div class="row">
      <button class="pbtn" data-act="reset-settings">איפוס הגדרות לברירת מחדל</button>
      <button class="pbtn danger" data-act="reset-all">מחיקת כל הנתונים</button>
    </div>
  </section>`;
}

function bindData() {
  const $ = (a: string) => root!.querySelector<HTMLElement>(`[data-act=${a}]`)!;
  $('backup').onclick = () => download(`eliya-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(store.data, null, 1), 'application/json');
  $('restore').addEventListener('change', async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    try {
      const d = JSON.parse(await f.text()) as SaveData;
      if (d.version !== 1 || !d.settings || !Array.isArray(d.words)) throw new Error('bad');
      store.replace({ ...d, settings: { ...defaultSettings(), ...d.settings } });
      void notify('הגיבוי נטען.');
      render();
    } catch { void notify('הקובץ אינו גיבוי תקין.'); }
  });
  $('reset-settings').onclick = async () => { if (await ask('לאפס את ההגדרות? מילים, יומן ומדבקות יישארו.')) { store.update((d) => { d.settings = defaultSettings(); }); applyVolumes(); render(); } };
  $('reset-all').onclick = async () => { if (await ask('למחוק את כל הנתונים, כולל יומן, מילים ומדבקות?')) { store.resetAll(); applyVolumes(); render(); } };
}

function bindSummary() {
  const $ = (a: string) => root!.querySelector<HTMLElement>(`[data-act=${a}]`)!;
  const date = new Date().toISOString().slice(0, 10);
  $('export-html').onclick = () => download(`סיכום-שבועי-${store.settings.childName}-${date}.html`, reportHTML(), 'text/html');
  $('export-csv').onclick = () => download(`יומן-תגובות-${store.settings.childName}-${date}.csv`, csv(), 'text/csv');
  $('copy').onclick = async () => {
    const doc = new DOMParser().parseFromString(reportHTML(), 'text/html');
    doc.querySelectorAll('tr').forEach((tr) => { tr.append(doc.createTextNode('\n')); tr.querySelectorAll('td,th').forEach((c) => c.append(doc.createTextNode(' | '))); });
    doc.querySelectorAll('h1,h2,p,li').forEach((e) => e.append(doc.createTextNode('\n')));
    doc.querySelectorAll('style,title').forEach((e) => e.remove());
    const text = (doc.body.textContent ?? '').replace(/\n\s*\n+/g, '\n\n').trim();
    try { await navigator.clipboard.writeText(text); void notify('הסיכום הועתק. אפשר להדביק אותו בהודעה לקלינאית.'); }
    catch { void notify('ההעתקה נחסמה בחלון הזה. נסו "הורדת דוח" או פתחו את המשחק ישירות בדפדפן.'); }
  };
  $('print').onclick = () => {
    const pa = root!.querySelector('#print-area') as HTMLElement;
    const doc = new DOMParser().parseFromString(reportHTML(), 'text/html');
    pa.innerHTML = doc.body.innerHTML;
    document.body.classList.add('printing');
    window.print();
    setTimeout(() => document.body.classList.remove('printing'), 500);
  };
}

const bind: Record<string, () => void> = {
  summary: bindSummary, words: bindWords, adventure: bindSettings, journal: bindJournal,
  sound: bindSound, look: bindLook, data: bindData,
};
