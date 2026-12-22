'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const nav = one('nav'), menu = one('.menu');
function toggleMenu(show) {
  nav.classList.toggle('open',show);
  menu.setAttribute('aria-expanded', String(show));
  menu.setAttribute('aria-label', show ? '메뉴 닫기' : '메뉴 열기');
  menu.textContent = show ? '×' : '☰';
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',event => {
  if (event.target !== menu) toggleMenu(false);
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const dialog = one('dialog'), video = one('video');
let current;
function playFilm(slug, lang) {
  const film = one('#film-' + slug);
  current = slug;
  one('#filmName').textContent = film.querySelector('h3').textContent;
  one('.playerFoot a').href = film.querySelector('a').href;
  all('[data-switch]').forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.switch===lang)));
  video.poster = film.querySelector('img').src;
  video.src = 'assets/' + slug + '-' + lang + '.mp4';
  if (!dialog.open) dialog.showModal();
  video.play().catch(()=>{ /* Native controls remain available if autoplay is blocked. */ });
}
all('[data-film]').forEach(btn => btn.onclick = () => playFilm(btn.dataset.film,btn.dataset.lang));
all('[data-switch]').forEach(btn => btn.onclick = () => {
  if(btn.getAttribute('aria-pressed')!=='true') playFilm(current,btn.dataset.switch);
});
one('.close').onclick = () => dialog.close();
dialog.addEventListener('click',event => {
  if (event.target!==dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close();
});
dialog.addEventListener('close',()=> {
  video.pause();
  video.removeAttribute('src');
  video.load();
});

// Only the overflow belongs to the disclosure, even before scripts load.
const firstReels=one('#reels'), remaining=one('#remaining-reels');
const extra=one('#extra-reels'), collapse=extra.querySelector('button');
const previewCount=firstReels.childElementCount;
const cards=[...firstReels.children,...remaining.children];
collapse.hidden=false;
collapse.onclick=()=>{
  extra.open=false;
  one('#archive h2').focus({preventScroll:true});
  one('#archive').scrollIntoView();
};
all('[data-order]').forEach(button=>button.onclick=()=>{
  const by=button.dataset.order==='popular' ? 'views' : 'index';
  cards.sort((a,b)=>Number(b.dataset[by])-Number(a.dataset[by]));
  firstReels.replaceChildren(...cards.slice(0,previewCount));
  remaining.replaceChildren(...cards.slice(previewCount));
  all('[data-order]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
});
