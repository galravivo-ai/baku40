// Parent Dashboard: a separate HTML overlay (not part of the child's game screens).
// Shows progress per skill and lets the parent choose content, difficulty and voice settings.
import { Content, letterWord, type SkillId } from '../core/content';
import { Save, type Settings } from '../core/save';
import { Learn } from '../learning/engine';
import { Voice } from '../core/voice';
import { Sound } from '../core/audio';
import { Adventure } from '../core/adventure';

const SKILL_NAMES: Record<SkillId, string> = {
  numbers: 'זיהוי מספרים', counting: 'ספירה והתאמת מספר לכמות', letters: 'זיהוי אותיות (לפי שם)', letterMatch: 'התאמת אותיות זהות', sequence: 'מספר חסר ברצף',
};
const GAME_NAMES: Record<string, string> = { ballCount: 'אוספים כדורים', kickGoal: 'בעיטה לשער', laneDrive: 'נוהגים בנתיב', parking: 'חניון', eggRescue: 'ביצי דינוזאור', feedDino: 'מאכילים דינוזאור', hoopShot: 'קולעים לסל', basketCount: 'סופרים סלים' };
const HAIR = [['#5a3a22', 'חום'], ['#2a1d16', 'שחור'], ['#c98a3a', 'בלונד כהה'], ['#e8c070', 'בלונד'], ['#a0461f', 'ג׳ינג׳י']];
const SKIN = [['#f2c7a0', 'בהיר'], ['#ffdcb8', 'בהיר מאוד'], ['#d9a27a', 'שזוף'], ['#b97f55', 'כהה'], ['#8a5a3b', 'כהה מאוד']];

const CSS = `
#parent-area{position:fixed;inset:0;z-index:50;background:rgba(18,12,52,.72);display:flex;align-items:center;justify-content:center;font-family:Rubik,Arial,sans-serif;direction:rtl}
#parent-area .pa{background:#fbf9ff;width:min(1200px,96vw);height:min(860px,94vh);border-radius:28px;box-shadow:0 20px 60px rgba(0,0,0,.4);display:flex;flex-direction:column;overflow:hidden;color:#231d4a}
#parent-area header{display:flex;align-items:center;gap:16px;padding:18px 26px;background:#3a2f86;color:#fff}
#parent-area header h1{font-size:26px;margin:0;flex:1;font-weight:800}
#parent-area header button{font:inherit;font-weight:700;border:0;border-radius:14px;padding:10px 20px;background:#ffd23a;color:#231d4a;cursor:pointer;font-size:18px}
#parent-area nav{display:flex;gap:6px;padding:12px 20px 0;background:#ece8ff}
#parent-area nav button{font:inherit;border:0;background:transparent;padding:12px 20px;border-radius:14px 14px 0 0;font-size:18px;font-weight:700;color:#5a5290;cursor:pointer}
#parent-area nav button.on{background:#fbf9ff;color:#231d4a}
#parent-area main{flex:1;overflow:auto;padding:22px 28px 40px}
#parent-area h2{font-size:21px;margin:22px 0 10px}
#parent-area h2:first-child{margin-top:0}
#parent-area .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
#parent-area .card{background:#fff;border:1px solid #e1dcf7;border-radius:16px;padding:14px 16px}
#parent-area .card b{display:block;font-size:30px;font-weight:800;color:#3a2f86}
#parent-area .card span{font-size:15px;color:#6b6496}
#parent-area .rec{background:#fff8dc;border:1px solid #f3dd8a;border-radius:16px;padding:12px 18px;margin:0}
#parent-area .rec li{margin:6px 0;font-size:17px}
#parent-area .ready{background:#e3fbe9;border:1px solid #9be0b0;border-radius:16px;padding:14px 18px;display:flex;gap:16px;align-items:center;font-size:17px}
#parent-area .chips{display:flex;flex-wrap:wrap;gap:8px}
#parent-area .chip{min-width:44px;height:44px;padding:0 8px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px;background:#eee;color:#666}
#parent-area .m3{background:#c9f2d3;color:#156b2e}#parent-area .m2{background:#fff0b3;color:#7a5a00}#parent-area .m1{background:#ffd6d6;color:#9a1f1f}
#parent-area table{border-collapse:collapse;width:100%;background:#fff;border-radius:14px;overflow:hidden;font-size:16px}
#parent-area th,#parent-area td{padding:10px 12px;border-bottom:1px solid #eee;text-align:right}
#parent-area th{background:#f1eeff}
#parent-area .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:8px 0}
#parent-area label.opt{display:flex;gap:8px;align-items:center;background:#fff;border:1px solid #e1dcf7;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:17px}
#parent-area label.opt.small{padding:6px 10px;font-size:20px;font-weight:800}
#parent-area input[type=number]{font:inherit;width:80px;padding:6px 8px;border-radius:10px;border:1px solid #ccc;font-size:17px}
#parent-area .btn{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 18px;background:#3a2f86;color:#fff;cursor:pointer;font-size:16px}
#parent-area .btn.warn{background:#d9480f}
#parent-area .btn.green{background:#2b9a4a}
#parent-area .muted{color:#6b6496;font-size:15px}
#parent-area .sw{width:34px;height:34px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #ccc;cursor:pointer}
#parent-area .sw.on{box-shadow:0 0 0 3px #3a2f86}
`;

let root: HTMLDivElement | null = null;

export function openParentArea(onClose: () => void) {
  if (root) return;
  if (!document.getElementById('parent-css')) {
    const st = document.createElement('style'); st.id = 'parent-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  root = document.createElement('div');
  root.id = 'parent-area';
  root.innerHTML = `<div class="pa"><header><h1>אזור ההורים · נועם בממלכת הכוכבים</h1><button data-close>חזרה למשחק</button></header>
    <nav><button data-tab="summary" class="on">סיכום והמלצות</button><button data-tab="skills">לפי מיומנות</button><button data-tab="history">היסטוריה</button><button data-tab="settings">הגדרות</button></nav><main></main></div>`;
  document.body.appendChild(root);
  const main = root.querySelector('main')!;
  const tabs = root.querySelectorAll<HTMLButtonElement>('nav button');
  const show = (t: string) => {
    tabs.forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
    main.innerHTML = '';
    ({ summary, skills, history, settings } as Record<string, (m: HTMLElement) => void>)[t](main);
  };
  tabs.forEach((b) => b.addEventListener('click', () => show(b.dataset.tab!)));
  root.querySelector('[data-close]')!.addEventListener('click', () => { Save.flush(); root?.remove(); root = null; onClose(); });
  show('summary');
}

const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '—');
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const chipClass = (m: number, seen: number) => (!seen ? '' : m >= 0.7 ? 'm3' : m >= 0.42 ? 'm2' : 'm1');

function summary(m: HTMLElement) {
  const d = Save.day();
  const all = Object.values(Save.data.log);
  const tot = all.reduce((a, x) => ({ tasks: a.tasks + x.tasks, ft: a.ft + x.firstTry, hints: a.hints + x.hints }), { tasks: 0, ft: 0, hints: 0 });
  const letters = [...new Set([...Learn.independent('letters')])];
  const hardL = [...new Set([...Learn.struggling('letters'), ...Learn.struggling('letterMatch')])];
  const hardN = [...new Set([...Learn.struggling('numbers')])].sort((a, b) => +a - +b);
  const cnt = Learn.summary('counting');
  const stage = Save.data.settings.stage;
  const ready = Learn.stageReady();
  m.innerHTML = `
    <h2>היום</h2>
    <div class="cards">
      <div class="card"><b>${d.tasks}</b><span>משימות שהושלמו היום</span></div>
      <div class="card"><b>${pct(d.firstTry, d.tasks)}</b><span>הצלחה בניסיון הראשון</span></div>
      <div class="card"><b>${d.hints}</b><span>רמזים שנדרשו</span></div>
      <div class="card"><b>${Math.round(d.seconds / 60)} / ${Save.data.settings.minutes}</b><span>דקות משחק (מומלץ)</span></div>
      <div class="card"><b>${Save.data.adventure.done ? 'הושלמה' : `${Save.data.adventure.step}/${Adventure.steps().length}`}</b><span>ההרפתקה היומית: ${esc(Adventure.day().title)}</span></div>
    </div>
    <h2>מתחילת הדרך</h2>
    <div class="cards">
      <div class="card"><b>${tot.tasks}</b><span>משימות בסך הכול</span></div>
      <div class="card"><b>${pct(tot.ft, tot.tasks)}</b><span>הצלחה בניסיון ראשון</span></div>
      <div class="card"><b>${tot.hints}</b><span>רמזים</span></div>
      <div class="card"><b>${Save.data.daysPlayed.length}</b><span>ימי משחק</span></div>
      <div class="card"><b>${Save.data.stars}</b><span>כוכבים · ${Save.data.gems} יהלומים</span></div>
    </div>
    <h2>המלצה לתרגול הבא</h2>
    <ul class="rec">${Learn.recommendation().map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    ${ready ? `<h2>מוכנות לשלב הבא</h2><div class="ready"><span>נועם שולט בחומר של שלב ${stage}. המעבר לשלב ${stage + 1} נעשה רק באישורכם.</span><button class="btn green" data-up>לאשר מעבר לשלב ${stage + 1}</button></div>` : ''}
    <h2>אותיות שנועם מזהה באופן עצמאי</h2>
    <div class="chips">${letters.length ? letters.map((l) => `<span class="chip m3">${l}</span>`).join('') : '<span class="muted">עדיין אין מספיק נתונים (אות נחשבת "עצמאית" אחרי 3 פעמים לפחות, רובן בניסיון ראשון).</span>'}</div>
    <h2>אותיות שקשה לו איתן</h2>
    <div class="chips">${hardL.length ? hardL.map((l) => `<span class="chip m1">${l}</span>`).join('') : '<span class="muted">אין כרגע.</span>'}</div>
    <h2>מספרים שקשה לו איתם</h2>
    <div class="chips">${hardN.length ? hardN.map((l) => `<span class="chip m1">${l}</span>`).join('') : '<span class="muted">אין כרגע.</span>'}</div>
    <h2>ספירה והבנת כמויות</h2>
    <p>${cnt.seen ? `${cnt.seen} משימות ספירה, ${cnt.firstTryPct}% בניסיון ראשון. רמה נוכחית: ${cnt.level}/5.` : 'עדיין לא תורגלה ספירה.'}</p>
    <p class="muted">הנתונים נשמרים רק במחשב הזה ואינם נשלחים לשום מקום. נועם לא רואה אחוזים או טעויות במסכי המשחק.</p>`;
  m.querySelector('[data-up]')?.addEventListener('click', () => {
    if (!confirm(`להעביר את נועם לשלב ${stage + 1}?`)) return;
    Save.data.settings.stage = (stage + 1) as Settings['stage']; Save.save(); summary(m);
  });
}

function skills(m: HTMLElement) {
  const ids: SkillId[] = ['numbers', 'counting', 'letters', 'letterMatch', 'sequence'];
  m.innerHTML = `<p class="muted">כל מיומנות נמדדת בנפרד. צבע: ירוק – שולט, צהוב – בתהליך, אדום – זקוק לחיזוק, אפור – עוד לא תורגל. הרמה (1–5) עולה אחרי 3 הצלחות רצופות בניסיון ראשון ויורדת אחרי טעויות.</p>` +
    ids.map((sk) => {
      const s = Learn.summary(sk);
      const items = Learn.universe(sk);
      const allowed = Learn.skillEnabled(sk);
      return `<h2>${SKILL_NAMES[sk]} ${allowed ? '' : '<span class="muted">(לא פעיל בשלב הנוכחי)</span>'}</h2>
        <div class="row"><span>רמה ${s.level}/5</span> · <span>${s.seen} תרגולים</span> · <span>ניסיון ראשון: ${s.firstTryPct ?? '—'}${s.firstTryPct === null ? '' : '%'}</span> · <span>${s.hinted} עם רמז</span></div>
        <div class="chips">${items.map((it) => { const st = Learn.stat(sk, it); return `<span class="chip ${chipClass(st.mastery, st.seen)}" title="${st.seen} פעמים · ${st.firstTry} בניסיון ראשון">${it}</span>`; }).join('')}</div>`;
    }).join('');
}

function history(m: HTMLElement) {
  const days = Object.values(Save.data.log).sort((a, b) => b.date.localeCompare(a.date));
  if (!days.length) { m.innerHTML = '<p class="muted">עדיין אין היסטוריה.</p>'; return; }
  m.innerHTML = `<table><thead><tr><th>תאריך</th><th>משימות</th><th>ניסיון ראשון</th><th>רמזים</th><th>משחקונים</th><th>דקות</th><th>פירוט</th></tr></thead><tbody>${days.map((d) => `
    <tr><td>${d.date.split('-').reverse().join('/')}</td><td>${d.tasks}</td><td>${pct(d.firstTry, d.tasks)}</td><td>${d.hints}</td><td>${d.games}</td><td>${Math.round(d.seconds / 60)}</td>
    <td>${(Object.entries(d.skills) as [SkillId, { n: number; ft: number }][]).map(([k, v]) => `${SKILL_NAMES[k]}: ${v.ft}/${v.n}`).join(' · ')}</td></tr>`).join('')}</tbody></table>
    <h2>משחקונים ששוחקו</h2><p>${Object.entries(Save.data.plays).map(([k, v]) => `${GAME_NAMES[k] ?? k}: ${v}`).join(' · ') || '—'}</p>`;
}

function settings(m: HTMLElement) {
  const s = Save.data.settings;
  const stages = Content.curriculum.stages;
  const letters = Content.curriculum.letterOrder;
  const voiceName = Voice.hebrewVoiceName;
  m.innerHTML = `
    <h2>שלב לימודי</h2>
    <div class="row">${[1, 2, 3, 4].map((n) => `<label class="opt"><input type="radio" name="stage" value="${n}" ${s.stage === n ? 'checked' : ''}> שלב ${n} – ${stages[n].name}</label>`).join('')}</div>
    <p class="muted">שלב 1: מספרים 1–5, אותיות א–ג, שתי אפשרויות. שלב 2: עד 10, אות חדשה בכל פעם ואותיות השם נועם, עד 3 אפשרויות. שלב 3: מספר חסר ברצף ועוד אותיות. שלב 4 רק כשנועם מוכן.</p>
    <h2>מספרים לתרגול</h2>
    <div class="row"><label class="opt"><input type="checkbox" data-auto="numbers" ${s.numbers ? '' : 'checked'}> אוטומטי לפי השלב</label>
    ${Array.from({ length: 10 }, (_, i) => i + 1).map((n) => `<label class="opt small"><input type="checkbox" data-num="${n}" ${s.numbers?.includes(n) ? 'checked' : ''} ${s.numbers ? '' : 'disabled'}> ${n}</label>`).join('')}</div>
    <h2>אותיות לתרגול</h2>
    <div class="row"><label class="opt"><input type="checkbox" data-auto="letters" ${s.letters ? '' : 'checked'}> אוטומטי לפי השלב</label>
    <button class="btn" data-name>רק האותיות של "נועם"</button></div>
    <div class="row">${letters.map((l) => `<label class="opt small" title="${letterWord(l)}"><input type="checkbox" data-let="${l}" ${s.letters?.includes(l) ? 'checked' : ''} ${s.letters ? '' : 'disabled'}> ${l}</label>`).join('')}</div>
    <h2>מיומנויות בתרגול היומי</h2>
    <div class="row">${(Object.keys(SKILL_NAMES) as SkillId[]).map((k) => `<label class="opt"><input type="checkbox" data-skill="${k}" ${s.skills[k] !== false ? 'checked' : ''}> ${SKILL_NAMES[k]}</label>`).join('')}</div>
    <h2>היקף יומי</h2>
    <div class="row"><label class="opt">משחקונים בהרפתקה היומית <input type="number" min="1" max="10" data-n="tasksPerDay" value="${s.tasksPerDay}"></label>
    <label class="opt">זמן משחק מומלץ (דקות) <input type="number" min="5" max="40" data-n="minutes" value="${s.minutes}"></label>
    <button class="btn" data-restart>להתחיל מחדש את ההרפתקה של היום</button></div>
    <h2>הקראה בעברית</h2>
    <div class="row">
      <label class="opt"><input type="radio" name="voice" value="auto" ${s.voice === 'auto' ? 'checked' : ''}> אוטומטי</label>
      <label class="opt"><input type="radio" name="voice" value="tts" ${s.voice === 'tts' ? 'checked' : ''}> תמיד קול המחשב</label>
      <label class="opt"><input type="radio" name="voice" value="parent" ${s.voice === 'parent' ? 'checked' : ''}> ההורה מקריא (בועת טקסט גדולה)</label>
      <label class="opt">מהירות <input type="range" min="0.6" max="1.2" step="0.05" data-rate value="${s.rate}"></label>
      <button class="btn green" data-test>בדיקת קול</button>
    </div>
    <p class="muted">${voiceName ? `נמצא קול עברי: ${esc(voiceName)}.` : 'לא נמצא קול עברי בדפדפן הזה. מומלץ Microsoft Edge (קולות עבריים טבעיים), Safari, או התקנת חבילת דיבור עברית ב-Windows. עד אז הטקסט מוצג בבועה גדולה להקראה ע״י ההורה.'}
    אפשר גם להוסיף הקלטות קול אמיתיות דרך הקובץ content/voice.json.</p>
    <h2>צלילים</h2>
    <div class="row"><label class="opt"><input type="checkbox" data-music ${s.music ? 'checked' : ''}> מוזיקת רקע</label><label class="opt"><input type="checkbox" data-sfx ${s.sfx ? 'checked' : ''}> אפקטים קוליים</label></div>
    <h2>המראה של נועם</h2>
    <div class="row">שיער: ${HAIR.map(([c, n]) => `<span class="sw ${s.hair === c ? 'on' : ''}" data-hair="${c}" title="${n}" style="background:${c}"></span>`).join('')}</div>
    <div class="row">עור: ${SKIN.map(([c, n]) => `<span class="sw ${s.skin === c ? 'on' : ''}" data-skin="${c}" title="${n}" style="background:${c}"></span>`).join('')}</div>
    <h2>נתונים</h2>
    <div class="row"><button class="btn" data-export>ייצוא התקדמות (קובץ)</button><label class="btn">ייבוא<input type="file" accept=".json" data-import hidden></label><button class="btn warn" data-reset>איפוס כל ההתקדמות</button></div>
    <p class="muted">כל המידע נשמר מקומית בדפדפן (localStorage) ולא נשלח לשום שירות.</p>`;

  const save = () => { Save.save(); };
  m.querySelectorAll<HTMLInputElement>('input[name=stage]').forEach((r) => r.addEventListener('change', () => {
    const n = Number(r.value) as Settings['stage'];
    if (n === 4 && !confirm('שלב 4 מיועד רק כשנועם שולט היטב בשלבים הקודמים. לאשר?')) { settings(m); return; }
    s.stage = n; save();
  }));
  m.querySelector<HTMLInputElement>('[data-auto=numbers]')!.addEventListener('change', (e) => { s.numbers = (e.target as HTMLInputElement).checked ? null : [1, 2, 3, 4, 5]; save(); settings(m); });
  m.querySelector<HTMLInputElement>('[data-auto=letters]')!.addEventListener('change', (e) => { s.letters = (e.target as HTMLInputElement).checked ? null : ['א', 'ב', 'ג']; save(); settings(m); });
  m.querySelectorAll<HTMLInputElement>('[data-num]').forEach((c) => c.addEventListener('change', () => {
    const v = [...m.querySelectorAll<HTMLInputElement>('[data-num]:checked')].map((x) => Number(x.dataset.num));
    if (v.length < 2) { c.checked = true; alert('צריך לבחור לפחות שני מספרים.'); return; }
    s.numbers = v; save();
  }));
  m.querySelectorAll<HTMLInputElement>('[data-let]').forEach((c) => c.addEventListener('change', () => {
    const v = [...m.querySelectorAll<HTMLInputElement>('[data-let]:checked')].map((x) => x.dataset.let!);
    if (v.length < 2) { c.checked = true; alert('צריך לבחור לפחות שתי אותיות.'); return; }
    s.letters = v; save();
  }));
  m.querySelector('[data-name]')!.addEventListener('click', () => { s.letters = ['נ', 'ו', 'ע', 'ם', 'מ']; save(); settings(m); });
  m.querySelectorAll<HTMLInputElement>('[data-skill]').forEach((c) => c.addEventListener('change', () => { s.skills[c.dataset.skill as SkillId] = c.checked; save(); }));
  m.querySelectorAll<HTMLInputElement>('[data-n]').forEach((c) => c.addEventListener('change', () => {
    const k = c.dataset.n as 'tasksPerDay' | 'minutes';
    s[k] = Math.max(Number(c.min), Math.min(Number(c.max), Math.round(Number(c.value) || 1))); save();
  }));
  m.querySelector('[data-restart]')!.addEventListener('click', () => { Adventure.restart(); save(); const b = m.querySelector('[data-restart]') as HTMLElement; b.textContent = 'ההרפתקה תתחיל מההתחלה'; });
  m.querySelectorAll<HTMLInputElement>('input[name=voice]').forEach((r) => r.addEventListener('change', () => { s.voice = r.value as Settings['voice']; save(); }));
  m.querySelector<HTMLInputElement>('[data-rate]')!.addEventListener('change', (e) => { s.rate = Number((e.target as HTMLInputElement).value); save(); });
  m.querySelector('[data-test]')!.addEventListener('click', () => { Sound.unlock(); Voice.say('שלום נועם! בוא נמצא את המספר שלוש!'); });
  m.querySelector<HTMLInputElement>('[data-music]')!.addEventListener('change', (e) => { Sound.unlock(); Sound.setMusic((e.target as HTMLInputElement).checked); });
  m.querySelector<HTMLInputElement>('[data-sfx]')!.addEventListener('change', (e) => { s.sfx = (e.target as HTMLInputElement).checked; save(); });
  m.querySelectorAll<HTMLElement>('[data-hair]').forEach((el) => el.addEventListener('click', () => { s.hair = el.dataset.hair!; save(); settings(m); }));
  m.querySelectorAll<HTMLElement>('[data-skin]').forEach((el) => el.addEventListener('click', () => { s.skin = el.dataset.skin!; save(); settings(m); }));
  m.querySelector('[data-export]')!.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([Save.export()], { type: 'application/json' }));
    a.download = `noam-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  });
  m.querySelector<HTMLInputElement>('[data-import]')!.addEventListener('change', async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    try { Save.import(await f.text()); alert('ההתקדמות יובאה.'); settings(m); } catch { alert('הקובץ לא תקין.'); }
  });
  m.querySelector('[data-reset]')!.addEventListener('click', () => {
    if (!confirm('למחוק את כל ההתקדמות של נועם? אי אפשר לבטל.')) return;
    if (!confirm('בטוח? כל הכוכבים, האוספים והנתונים יימחקו.')) return;
    Save.reset(); settings(m);
  });
}
