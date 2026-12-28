/* "Apna Package": the client ticks the services she likes, gives the set a name and keeps it on her phone.
   One tap puts the whole set in the cart. The total is the rate list added up: no discount of its own. */
const myPacks = () => store.get('mypacks', []).map(p => ({...p, items:p.items.filter(id => ITEMS[id])})).filter(p => p.items.length);
let packDraft = {id:'', name:'', picked:new Set()};
const packSum = ids => ids.reduce((s, id) => s + ITEMS[id].price, 0);
const packFrom = ids => ids.some(id => ITEMS[id].from) ? 'from ' : '';
const packCount = n => `${n} service${n === 1 ? '' : 's'}`;
// the heading is added only when the same words appear twice in a category, such as "Crylon" bridal and engagement
const packName = id => { const i = ITEMS[id]; return i.title && !i.label.includes(i.title) && Object.values(ITEMS).some(x => x !== i && x.cat === i.cat && x.label === i.label) ? `${i.label} · ${i.title}` : i.label; };
const packable = id => !(PASS.on && id === PASS.item);   // the year's threading pass has its own page
// for the salon: a saved package that is wholly in the cart is named in the booking
const packNotes = () => myPacks().filter(p => p.items.every(id => cart[id])).map(p => `Apna Package: ${p.name}`);
const packTile = () => `<a class="reftile mypacktile" href="#mypack"><i>${li('list')}</i><span><b>Apna Package banayein</b><small>Apni pasand ki services chuniye aur ek saath book kijiye</small></span><em>›</em></a>`;

function packView() {
  const saved = myPacks(), picked = packDraft.picked;
  const group = c => {
    const ids = c.tables.flatMap(t => t.ids.flat()).filter(packable), on = ids.filter(id => picked.has(id)).length;
    return `<details class="pkcat"${on ? ' open' : ''}><summary><b>${esc(c.name)}</b><em>${on ? `${on} chuni` : ''}</em></summary>
      ${ids.map(id => `<label class="pkrow"><input type="checkbox" data-pick="${id}"${picked.has(id) ? ' checked' : ''}><span>${esc(packName(id))}</span><b>${ITEMS[id].from ? 'from ' : ''}${inr(ITEMS[id].price)}</b></label>`).join('')}</details>`;
  };
  view.innerHTML = bar('Apna Package', '#home') + `
    ${saved.length ? `<section><h2>Mere package</h2>${saved.map(p => `<article class="card pkcard"><div class="top"><h3>${esc(p.name)}</h3><span class="price">${packFrom(p.items)}${inr(packSum(p.items))}</span></div>
      <ul>${p.items.map(id => `<li><span>${esc(packName(id))}</span><b>${inr(ITEMS[id].price)}</b></li>`).join('')}</ul>
      <button type="button" class="btn" data-packadd="${p.id}">Cart mein daalein</button>
      <div class="acts"><button type="button" data-packedit="${p.id}">Badlein</button><button type="button" data-packdel="${p.id}">Hatayein</button></div></article>`).join('')}</section>` : ''}
    <section class="pkbuild"><h2>${packDraft.id ? 'Package badlein' : 'Naya package banayein'}</h2>
      <p class="note">Category kholiye aur jo service pasand ho, us par tick kijiye.</p>
      <label class="field">Package ka naam<input id="pkname" maxlength="30" placeholder="Jaise: Mera Glow Package" value="${esc(packDraft.name)}"></label>
      ${CATS.map(group).join('')}</section>
    <div class="pkbar"><span><b id="pksum"></b><small id="pknum"></small></span><button type="button" class="btn" data-packsave>Package save karein</button></div>`;
  packTotals();
}
function packTotals() {
  const ids = [...packDraft.picked];
  $('#pksum').textContent = packFrom(ids) + inr(packSum(ids));
  $('#pknum').textContent = ids.length ? `${packCount(ids.length)} chuni` : 'Abhi kuch nahi chuna';
}
// the cart's list, ready to be kept as a package
function packFromCart() {
  packDraft = {id:'', name:'', picked:new Set(Object.keys(cart).filter(id => packable(id) && CATS.some(c => c.name === ITEMS[id].cat)))};
  location.hash = 'mypack';
}

document.addEventListener('change', e => {
  const id = e.target.dataset?.pick;
  if (!id) return;
  packDraft.picked[e.target.checked ? 'add' : 'delete'](id);
  const box = e.target.closest('details'), on = box.querySelectorAll('input:checked').length;
  box.querySelector('summary em').textContent = on ? `${on} chuni` : '';
  packTotals();
});
document.addEventListener('input', e => { if (e.target.id === 'pkname') packDraft.name = e.target.value; });
document.addEventListener('click', e => {
  const el = e.target.closest('[data-packsave], [data-packadd], [data-packedit], [data-packdel], [data-packcart]');
  if (!el) return;
  const d = el.dataset, list = myPacks();
  if (d.packcart !== undefined) return packFromCart();
  if (d.packsave !== undefined) {
    const items = [...packDraft.picked];
    if (items.length < 2) return toast('Package ke liye kam se kam 2 services chuniye.');
    const p = {id:packDraft.id || Date.now().toString(36), name:packDraft.name.trim() || `Mera Package ${list.length + 1}`, items};
    const at = list.findIndex(x => x.id === p.id);
    if (at < 0) list.unshift(p); else list[at] = p;
    store.set('mypacks', list);
    packDraft = {id:'', name:'', picked:new Set()};
    packView(); window.scrollTo(0, 0); play('booked'); FX.confetti(.6); toast('Package save ho gaya!');
    return;
  }
  const p = list.find(x => x.id === (d.packadd || d.packedit || d.packdel));
  if (!p) return;
  if (d.packadd) {
    p.items.forEach(id => { if (!cart[id]) setQty(id, 1); });
    location.hash = 'cart';
  } else if (d.packedit) {
    packDraft = {id:p.id, name:p.name, picked:new Set(p.items)};
    packView(); $('.pkbuild').scrollIntoView({behavior:'smooth'});
  } else if (confirmTap(el)) {
    store.set('mypacks', list.filter(x => x.id !== p.id));
    if (packDraft.id === p.id) packDraft = {id:'', name:'', picked:new Set()};
    packView();
  }
});
