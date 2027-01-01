{
const $ = i => document.getElementById(i);
const PINK = '#ff8fd8', LIME = '#d4ff3a', BLUE = '#8f96ff', ORANGE = '#ff6a2b';

/* ---------- saved on this device only ---------- */
const KEY = 'globe-access';
const S = { votes: [], start: 0, hours: 8, done: {}, form: {} };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

/* ---------- swipe deck ---------- */
// w = points a "yes" gives to each direction
const CARDS = [
  { img: 'coffee', bg: LIME, q: 'Turning a stranger’s bad day around', w: { people: 2 } },
  { img: 'laptop', bg: ORANGE, q: 'Headphones on, one tricky problem, no meetings', w: { tech: 2, data: 1 } },
  { img: 'point', bg: BLUE, q: 'Pitching your idea to a full room', w: { sell: 2, people: 1 } },
  { img: 'stripe', bg: LIME, q: 'Moving something two pixels because it felt off', w: { make: 3 } },
  { img: 'shrug', bg: PINK, q: 'Finding out why the numbers look weird', w: { data: 2, tech: 1 } },
  { img: 'bolt', bg: ORANGE, q: 'Running an event while everything goes wrong', w: { run: 2, people: 1 } },
  { img: 'phone', bg: PINK, q: 'Ten messages, three calls, one deal closed', w: { sell: 2 } },
  { img: 'blazer', bg: LIME, q: 'Getting a chaotic team to finish on time', w: { run: 2 } }];
const WORLDS = {
  people: ['People and support', ['HR assistant', 'Customer success', 'Student adviser'], 'Ask someone in support what a hard day looks like.'],
  tech: ['Build and fix', ['Web developer', 'IT support', 'QA tester'], 'Fix one small thing and write down how you did it.'],
  sell: ['Sales and marketing', ['Sales development', 'Social media', 'Account executive'], 'Pitch one product you love in 60 seconds.'],
  make: ['Design and content', ['Junior designer', 'Video editor', 'Content writer'], 'Redo one bad poster or post and show both versions.'],
  data: ['Data and analysis', ['Data analyst', 'Finance assistant', 'Market researcher'], 'Take one public dataset and find one surprise in it.'],
  run: ['Operations and events', ['Project coordinator', 'Event assistant', 'Operations associate'], 'Plan one small event and keep the checklist.']};

function match() {
  const pts = {};
  S.votes.forEach((v, i) => v && Object.entries(CARDS[i].w).forEach(([k, n]) => pts[k] = (pts[k] || 0) + n));
  const best = Object.entries(pts).sort((a, b) => b[1] - a[1])[0];
  return S.votes.length === CARDS.length && best ? WORLDS[best[0]] : null;
}
function deck() {
  const n = S.votes.length, end = n >= CARDS.length;
  $('dots').innerHTML = CARDS.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  $('count').textContent = end ? 'All done. A starting point, not a verdict.' : `Card ${n + 1} of ${CARDS.length}: ${CARDS[n].q}`;
  $('acts').hidden = end; $('acts').style.display = end ? 'none' : '';
  $('undo').disabled = !n;
  if (end) {
    const m = match();
    $('deck').innerHTML = `<div class="res box">` + (m
      ? `<b>Your direction to explore</b><h3 class="fat">${m[0]}</h3><b>Roles to look up</b><ul class="chips">${m[1].map(r => `<li>${r}</li>`).join('')}</ul><b>Try it this week</b><p>${m[2]}</p>`
      : `<h3 class="fat">Eight nopes. Respect.</h3><p>Knowing what you do not want is useful. Bring that list to the first call and we will work backwards from it.</p>`)
      + `<div class="row"><a class="btn go" href="#plan">Plan it</a><button class="btn" id="again" type="button">Go again</button></div></div>`;
    $('again').addEventListener('click', () => { S.votes = []; save(); deck(); });
    return;
  }
  $('deck').innerHTML = CARDS.slice(n, n + 3).map((c, i) =>
    `<div class="card box${i ? '' : ' top'}" ${i ? 'aria-hidden="true"' : ''} style="z-index:${3 - i};transform:rotate(${[0, 3, -3][i]}deg) translateY(${i * 6}px)"><div class="pic" style="background:${c.bg}"><img src="img/${c.img}.svg" alt="" draggable="false"></div><p>${c.q}</p><span class="stamp y fat">Yes</span><span class="stamp n fat">Nope</span></div>`).join('');
  drag($('deck').firstChild);
}
let busy = false;
function vote(v) {
  if (busy || S.votes.length >= CARDS.length) return;
  busy = true;
  const c = $('deck').firstChild;
  c.classList.remove('drag');
  c.style.transform = `translateX(${v ? 120 : -120}%) rotate(${v ? 18 : -18}deg)`; c.style.opacity = 0;
  c.querySelector(v ? '.y' : '.n').style.opacity = 1;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  setTimeout(() => { S.votes.push(v ? 1 : 0); save(); busy = false; deck(); hideOut(); }, calm ? 0 : 260);
}
function drag(c) {
  let x0 = null, dx = 0;
  c.addEventListener('pointerdown', e => { if (busy) return; x0 = e.clientX; dx = 0; c.setPointerCapture(e.pointerId); c.classList.add('drag'); });
  c.addEventListener('pointermove', e => {
    if (x0 === null) return; dx = e.clientX - x0;
    c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    c.querySelector('.y').style.opacity = Math.max(0, dx / 90); c.querySelector('.n').style.opacity = Math.max(0, -dx / 90);
  });
  const end = cancel => () => {
    if (x0 === null) return; x0 = null; c.classList.remove('drag');
    if (!cancel && Math.abs(dx) > 90) vote(dx > 0);
    else { c.style.transform = ''; c.querySelectorAll('.stamp').forEach(s => s.style.opacity = 0); }
  };
  c.addEventListener('pointerup', end(false)); c.addEventListener('pointercancel', end(true));
}
$('yes').addEventListener('click', () => vote(true));
$('no').addEventListener('click', () => vote(false));
$('undo').addEventListener('click', () => { if (!busy) { S.votes.pop(); save(); deck(); } });

/* ---------- plan ---------- */
const STEPS = ['Direction', 'Proof', 'Visibility', 'Applications', 'Interviews', 'Offer'];
// h = hours of work per step; t = the task at each step
const ROUTES = [
  { id: 'graduate', name: 'First job after study', img: 'hoodie', c: PINK, h: [8, 10, 6, 14, 8, 2], t: [
    'Turn your course and interests into two job titles that really exist in adverts.',
    'Write up three projects, placements or part-time jobs as results, not duties.',
    'Set up your profile and list 20 alumni, teachers and past managers to contact.',
    'Send ten tailored applications, including graduate schemes with early deadlines.',
    'Practise two mock interviews and one group or online assessment.',
    'Compare training, pay and contract terms, then reply in writing.'] },
  { id: 'switching', name: 'Changing field', img: 'bolt', c: LIME, h: [12, 12, 10, 14, 10, 2], t: [
    'Test the new field with three conversations with people who do the job.',
    'Translate your experience into the new field’s words and close one skill gap.',
    'Rewrite your profile for the role you want and meet insiders each week.',
    'Send ten applications where your old field is an advantage, not a detour.',
    'Prepare a two-minute answer to “why the change?” and practise it aloud.',
    'Weigh any short-term pay drop against the next two years of progress.'] },
  { id: 'returning', name: 'Back after a break', img: 'coffee', c: ORANGE, h: [8, 12, 8, 12, 10, 2], t: [
    'Decide hours, travel and flexibility first, then choose roles that fit.',
    'Explain the break in one confident line and refresh one current skill.',
    'Restart contact with former colleagues and ask two for references.',
    'Send ten applications, including returner programmes and part-time roles.',
    'Rebuild interview rhythm with three short practice rounds.',
    'Agree flexibility, start date and pay in writing before you accept.'] },
  { id: 'stepping-up', name: 'Moving to a senior role', img: 'blazer', c: BLUE, h: [6, 10, 10, 8, 10, 4], t: [
    'Define the scope you want: team size, budget and decisions you will own.',
    'Build a file of five business results with numbers you can defend.',
    'Reach recruiters and leaders directly, since senior roles are often not advertised.',
    'Choose ten organisations and approach each with a specific reason.',
    'Practise a panel interview and a first-90-days presentation.',
    'Negotiate the full package: pay, bonus, notice period and title.'] }];
const HOURS = [[4, 'About 4'], [8, 'About 8'], [16, 'About 16']];

$('starts').innerHTML = ROUTES.map((r, i) => `<label style="--k:${r.c}"><input type="radio" name="start" id="s-${r.id}" value="${i}"${i === S.start ? ' checked' : ''}><span class="pic"><img src="img/${r.img}.svg" alt=""></span><b>${r.name}</b></label>`).join('');
$('hours').insertAdjacentHTML('beforeend', HOURS.map(([h, a]) => `<label><input type="radio" name="hours" id="h-${h}" value="${h}"${h === S.hours ? ' checked' : ''}>${a}</label>`).join(''));

let agenda = '';
function plan() {
  const r = ROUTES[S.start], h = S.hours, weeks = Math.ceil(r.h.reduce((a, b) => a + b) / h);
  let sum = 0;
  const rows = r.h.map((n, k) => {
    const a = Math.floor(sum / h) + 1; sum += n; const b = Math.max(a, Math.ceil(sum / h));
    return { name: STEPS[k], task: r.t[k], when: a === b ? `Week ${a}` : `Weeks ${a} to ${b}`, id: `${r.id}-${k}` };
  });
  $('plan').style.setProperty('--k', r.c);
  $('sum').textContent = `${r.name}: about ${weeks} weeks`;
  $('steps').innerHTML = rows.map(s => `<li><label><span class="wk">${s.when}<input type="checkbox" id="t-${s.id}" data-id="${s.id}"${S.done[s.id] ? ' checked' : ''} aria-label="${s.name} done"></span><span class="fat">${s.name}</span><span>${s.task}</span></label></li>`).join('');
  agenda = `${r.name}, about ${h} hours a week\n` + rows.map(s => `${S.done[s.id] ? '[done] ' : ''}${s.when} - ${s.name}: ${s.task}`).join('\n');
  const d = rows.filter(s => S.done[s.id]).length, p = d / rows.length * 100;
  $('left').textContent = d === rows.length ? 'All six done. Go celebrate.' : `${d} of ${rows.length} done`;
  $('fill').style.width = p + '%'; $('runner').style.left = `clamp(24px, ${p}%, calc(100% - 24px))`;
}
$('plan').addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'start') S.start = +t.value; else if (t.name === 'hours') S.hours = +t.value; else if (t.dataset.id) S.done[t.dataset.id] = t.checked;
  save(); plan(); hideOut();
  if (t.dataset.id) $(t.id).focus({ preventScroll: true });
});

/* ---------- services, each with its own picture ---------- */
const a = 'stroke="#141414" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const SVC = [
  ['Career direction', 'For when you know what you do not want, but not what you do.', 'You get two target roles with pay ranges.', LIME,
    `<circle cx="100" cy="92" r="72" fill="#fff" ${a}/><circle cx="100" cy="92" r="54" fill="#ff8fd8" ${a}/><path d="M128 52l-16 52-40 28 16-52z" fill="#fff" ${a}/><path d="M128 52l-16 52-24-24z" fill="#ff6a2b" ${a}/><path d="M100 6v14" ${a}/>`],
  ['CV and profile', 'We rebuild both around results an employer can check.', 'You get a CV, a profile and a reusable cover letter.', PINK,
    `<path d="M52 12h72l30 30v126H52z" fill="#fff" ${a}/><path d="M124 12v30h30" fill="#d4ff3a" ${a}/><circle cx="82" cy="56" r="14" fill="#2f3bff" ${a}/><path d="M70 92h66M70 112h66M70 132h40" ${a}/><path d="M132 126l12 12 24-28" fill="none" ${a} style="stroke:#ff6a2b;stroke-width:14"/>`],
  ['Application support', 'We choose roles with you and review each application before it goes.', 'You get a tracked list and a review every two weeks.', ORANGE,
    `<path d="M14 92L184 18l-44 138-44-38z" fill="#fff" ${a}/><path d="M184 18L72 108l4 50 20-40z" fill="#d4ff3a" ${a}/><path d="M12 134h28M26 158h26" ${a}/>`],
  ['Interview practice', 'Realistic rounds based on the actual job advert, recorded if you wish.', 'You get written feedback and answers to improve.', BLUE,
    `<path d="M18 16h108q12 0 12 12v50q0 12-12 12H64L36 112V90H18Q6 90 6 78V28q0-12 12-12z" fill="#fff" ${a}/><path d="M90 74h92q12 0 12 12v46q0 12-12 12h-12v24l-30-24H90q-12 0-12-12V86q0-12 12-12z" fill="#d4ff3a" ${a}/><path d="M34 42h74M34 62h30" ${a}/><path d="M112 109h.1M136 109h.1M160 109h.1" ${a} style="stroke-width:14"/>`],
  ['Offer and negotiation', 'We read the terms with you and rehearse the conversation.', 'You get a clear request and a fallback position.', LIME,
    `<path d="M26 74l64-58h74q10 0 10 10v68l-70 66q-8 8-16 0L26 92q-8-9 0-18z" fill="#ff8fd8" ${a}/><circle cx="144" cy="46" r="12" fill="#fff" ${a}/><path d="M72 96l38-36M84 118l38-36" ${a}/><path d="M152 40q22-34 38-18" fill="none" ${a}/>`],
  ['After a redundancy', 'A faster route that puts notice dates and income first.', 'You get a dated plan for your first 30 days.', PINK,
    `<rect x="26" y="30" width="148" height="132" rx="16" fill="#fff" ${a}/><path d="M26 66V46q0-16 16-16h116q16 0 16 16v20z" fill="#ff6a2b" ${a}/><path d="M62 16v28M138 16v28" ${a}/><path d="M52 90h.1M84 90h.1M116 90h.1M148 90h.1M52 114h.1M84 114h.1" ${a} style="stroke-width:15"/><circle cx="130" cy="128" r="22" fill="#d4ff3a" ${a}/><path d="M120 128l8 8 13-15" fill="none" ${a}/>`]];
$('svc').innerHTML = SVC.map(([t, d, g, bg, art]) => `<li><div class="pic" style="background:${bg}"><svg viewBox="0 0 200 180" aria-hidden="true">${art}</svg></div><div><h3>${t}</h3><p>${d}</p><p class="get">${g}</p></div></li>`).join('');

/* ---------- booking ---------- */
const hideOut = () => $('out').hidden = true;
const F = ['who', 'mail', 'iam', 'when', 'msg'];
F.forEach(i => { if (S.form[i]) $(i).value = S.form[i]; });
$('form').addEventListener('input', () => { F.forEach(i => S.form[i] = $(i).value); save(); hideOut(); });
$('emp').addEventListener('click', () => { $('iam').selectedIndex = 1; S.form.iam = $('iam').value; save(); hideOut(); });
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const seeker = $('iam').selectedIndex === 0, note = $('msg').value.trim(), m = match();
  const t = `${seeker ? 'First call request' : 'Hiring brief'}\nName: ${$('who').value}\nEmail: ${$('mail').value}\nBest time to call: ${$('when').value}`
    + (note ? `\n\n${note}` : '') + (seeker ? (m ? `\n\nDirection to explore: ${m[0]}` : '') + `\n\nMy plan: ${agenda}` : '');
  $('txt').textContent = t;
  $('send').href = 'sms:9354056621?&body=' + encodeURIComponent(t);
  $('out').hidden = false; $('out').focus();
});
async function copy(b, text) {
  const old = b.dataset.t ||= b.textContent;
  try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { b.textContent = 'Copy blocked'; }
  setTimeout(() => b.textContent = old, 2000);
}
$('copy').addEventListener('click', e => copy(e.currentTarget, agenda));
$('copy2').addEventListener('click', e => copy(e.currentTarget, $('txt').textContent));

deck(); plan();
}
