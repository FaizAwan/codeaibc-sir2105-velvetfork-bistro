const COURSES = [
  {id:'scallops', cat:'starters', name:'Seared Scallops', desc:'Brown butter, cauliflower silk, oscietra', price:24, img:'assets/scallops.webp'},
  {id:'garden', cat:'starters', name:'Garden on a Plate', desc:'Charred greens, herb oil, sourdough crisp', price:16, img:'assets/starter.jpg'},
  {id:'signature', cat:'starters', name:'Chef’s Signature', desc:'The course that built our name, changed weekly', price:21, img:'assets/dish2.webp'},
  {id:'duck', cat:'mains', name:'Duck, Beet & Cherry', desc:'Dry-aged breast, glazed beetroot, thyme jus', price:38, img:'assets/duck.webp'},
  {id:'counter', cat:'mains', name:'From the Counter', desc:'Market fish, fennel, brown shrimp butter', price:34, img:'assets/hero.webp'},
  {id:'room', cat:'mains', name:'Dining Room Classic', desc:'Slow beef, smoked marrow, red wine', price:36, img:'assets/interior.webp'},
  {id:'chocolate', cat:'desserts', name:'Dark Chocolate & Salt', desc:'70% ganache, olive oil, smoked salt', price:14, img:'assets/dessert.jpg'},
  {id:'chef-dessert', cat:'desserts', name:'Chef’s Sweet Finish', desc:'Whatever the kitchen is proudest of tonight', price:13, img:'assets/chef.webp'},
];
const MAX_COURSES = 7, MIN_COURSES = 3;
const plate = new Map();
const $ = s => document.querySelector(s);
const eur = n => '€' + n;

/* ---------- Nav ---------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60), {passive:true});
$('#burger').onclick = () => $('#nav-links').classList.toggle('open');

/* ---------- Pinned hero scroll-zoom ---------- */
const heroPin = $('.hero-pin'), heroImg = $('#hero-img'), heroText = $('#hero-text'),
      heroShade = $('#hero-shade'), heroMeta = $('#hero-meta');
let ticking = false;
function heroZoom(){
  const total = heroPin.offsetHeight - innerHeight;
  const p = Math.min(1, Math.max(0, scrollY / total));
  heroImg.style.transform = `scale(${1.02 + p * 0.55})`;
  heroImg.style.objectPosition = `center ${62 - p * 14}%`;
  const fade = Math.max(0, 1 - p * 1.9);
  heroText.style.opacity = fade;
  heroText.style.transform = `translateY(${-p * 90}px)`;
  heroMeta.style.opacity = fade;
  heroShade.style.background = `linear-gradient(180deg,rgba(18,16,13,${.55 + p*.3}),rgba(18,16,13,${.08 + p*.35}) 38%,rgba(18,16,13,.92) 88%)`;
  ticking = false;
}
addEventListener('scroll', () => { if(!ticking){ ticking = true; requestAnimationFrame(heroZoom); } }, {passive:true});
heroZoom();

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold:.14});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2400);
}

/* ---------- Builder ---------- */
let activeCat = 'starters';
function renderCourses(){
  $('#course-list').innerHTML = COURSES.filter(c => c.cat === activeCat).map(c => `
    <article class="course">
      <img src="${c.img}" alt="${c.name}" loading="lazy">
      <div class="course-info"><h3>${c.name}</h3><p>${c.desc}</p></div>
      <span class="course-price">${eur(c.price)}</span>
      <button class="add-btn ${plate.has(c.id) ? 'added' : ''}" data-id="${c.id}"
        aria-label="${plate.has(c.id) ? 'Remove' : 'Add'} ${c.name}">${plate.has(c.id) ? '✓' : '+'}</button>
    </article>`).join('');
  document.querySelectorAll('.add-btn').forEach(b => b.onclick = () => toggleCourse(b.dataset.id));
}
$('#tabs').addEventListener('click', e => {
  const tab = e.target.closest('.tab'); if(!tab) return;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active'); activeCat = tab.dataset.cat; renderCourses();
});

function toggleCourse(id){
  const c = COURSES.find(x => x.id === id);
  if(plate.has(id)){ plate.delete(id); toast(c.name + ' removed'); }
  else{
    if(plate.size >= MAX_COURSES){ toast('Your plate is full — ' + MAX_COURSES + ' courses maximum'); return; }
    plate.set(id, c); toast(c.name + ' added to your plate');
  }
  renderCourses(); renderPlate(true);
}

function renderPlate(bump){
  const items = [...plate.values()];
  const total = items.reduce((s,c) => s + c.price, 0);
  $('#plate-count').textContent = items.length;
  $('#plate-total').textContent = eur(total);
  $('#drawer-total').textContent = eur(total);
  $('#progress-bar').style.width = Math.min(100, items.length / MIN_COURSES * 100) + '%';
  const badge = $('#cart-badge');
  badge.textContent = items.length;
  if(bump){ badge.classList.add('bump'); setTimeout(() => badge.classList.remove('bump'), 320); }

  const hint = $('#plate-hint'), note = $('#capacity-note');
  if(items.length === 0){ hint.textContent = 'Add at least 3 courses to reserve.'; note.textContent = 'The plate holds up to 7 courses.'; }
  else if(items.length < MIN_COURSES){ hint.textContent = `Add ${MIN_COURSES - items.length} more course${MIN_COURSES - items.length > 1 ? 's' : ''} to reserve.`; note.textContent = `${MAX_COURSES - items.length} places left on your plate.`; }
  else if(items.length >= MAX_COURSES){ hint.textContent = 'A full plate. The kitchen will be impressed.'; note.textContent = 'Your plate is full.'; }
  else{ hint.textContent = 'Beautiful. Reserve it, or keep composing.'; note.textContent = `${MAX_COURSES - items.length} places left on your plate.`; }

  const li = c => `<li><span>${c.name}</span><span>${eur(c.price)} <button class="remove" data-remove="${c.id}" aria-label="Remove ${c.name}">✕</button></span></li>`;
  $('#plate-list').innerHTML = items.map(li).join('');
  $('#drawer-list').innerHTML = items.map(li).join('');
  $('#drawer-empty').style.display = items.length ? 'none' : 'block';
  document.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => toggleCourse(b.dataset.remove));

  const plateEl = $('#plate');
  plateEl.querySelectorAll('.plate-item').forEach(el => el.remove());
  items.forEach((c,i) => {
    const img = document.createElement('img');
    img.src = c.img; img.alt = c.name; img.className = 'plate-item';
    const angle = (i / Math.max(items.length,1)) * Math.PI * 2 - Math.PI/2;
    const r = items.length === 1 ? 0 : 31;
    img.style.left = (50 + Math.cos(angle) * r) + '%';
    img.style.top = (50 + Math.sin(angle) * r) + '%';
    plateEl.appendChild(img);
    requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add('on')));
  });

  const ready = items.length >= MIN_COURSES;
  $('#reserve-btn').disabled = !ready;
  $('#drawer-reserve').disabled = !ready;
  $('#reserve-summary').textContent = ready
    ? `Your menu: ${items.length} courses, ${eur(total)} per guest. Evenings only, two seatings.`
    : 'Evenings only, two seatings.';
}
renderCourses(); renderPlate(false);

/* ---------- Menu rail ---------- */
$('#rail').innerHTML = COURSES.map(c => `
  <article class="rail-card">
    <div class="img-wrap"><img src="${c.img}" alt="${c.name}" loading="lazy" draggable="false"></div>
    <div class="rc-body"><h3>${c.name}</h3><p>${c.desc}</p>
      <div class="rc-foot"><span>${eur(c.price)}</span>
      <button class="add-btn ${plate.has(c.id) ? 'added' : ''}" data-rail="${c.id}" aria-label="Add ${c.name}">+</button></div>
    </div>
  </article>`).join('');
function syncRailButtons(){
  document.querySelectorAll('[data-rail]').forEach(b => {
    b.classList.toggle('added', plate.has(b.dataset.rail));
    b.textContent = plate.has(b.dataset.rail) ? '✓' : '+';
  });
}
document.querySelectorAll('[data-rail]').forEach(b => b.onclick = () => { toggleCourse(b.dataset.rail); syncRailButtons(); });
const rail = $('#rail');
$('#rail-next').onclick = () => rail.scrollBy({left: 430, behavior:'smooth'});
$('#rail-prev').onclick = () => rail.scrollBy({left:-430, behavior:'smooth'});
let dragging = false, startX = 0, startScroll = 0;
rail.addEventListener('pointerdown', e => { dragging = true; startX = e.clientX; startScroll = rail.scrollLeft; rail.classList.add('dragging'); });
addEventListener('pointermove', e => { if(dragging) rail.scrollLeft = startScroll - (e.clientX - startX); });
addEventListener('pointerup', () => { dragging = false; rail.classList.remove('dragging'); });

/* ---------- Drawer ---------- */
const drawer = $('#drawer'), shade = $('#drawer-shade');
function openDrawer(o){ drawer.classList.toggle('on', o); shade.classList.toggle('on', o); }
$('#cart-btn').onclick = () => openDrawer(true);
$('#drawer-close').onclick = () => openDrawer(false);
shade.onclick = () => openDrawer(false);
addEventListener('keydown', e => { if(e.key === 'Escape') openDrawer(false); });

/* ---------- Reservation ---------- */
function goReserve(){
  openDrawer(false);
  document.querySelector('#reserve').scrollIntoView({behavior:'smooth'});
  setTimeout(() => $('#r-name').focus({preventScroll:true}), 800);
}
$('#reserve-btn').onclick = goReserve;
$('#drawer-reserve').onclick = goReserve;
$('#r-date').min = new Date().toISOString().split('T')[0];
$('#reserve-form').addEventListener('submit', e => {
  e.preventDefault();
  const items = [...plate.values()];
  const total = items.reduce((s,c) => s + c.price, 0);
  const lines = [
    'VelvetFork Bistro — Reservation',
    'Name: ' + $('#r-name').value,
    'Date: ' + $('#r-date').value + ' at ' + $('#r-time').value,
    'Guests: ' + $('#r-guests').value,
  ];
  if(items.length) lines.push('Tasting menu (' + items.length + ' courses, ' + eur(total) + '/guest): ' + items.map(c => c.name).join(', '));
  open('https://wa.me/923012481127?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your reservation');
});
