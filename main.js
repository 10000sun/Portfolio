// 이름 글자를 하나씩 올림
document.querySelectorAll('.split').forEach(el => {
  el.innerHTML = [...el.textContent].map((c, i) =>
    `<span style="animation-delay:${0.1 + i * 0.08}s">${c}</span>`).join('');
});

// 들어올 때 한 번만 나타남
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
}), { threshold: 0.25 });
document.querySelectorAll('.project .text, .project .scene, .section-title, .tags, .cta')
  .forEach(el => { el.classList.add('reveal'); reveal.observe(el); });

// 화면 가운데에 온 프로젝트를 "현재"로: 번호·이름·강조색만 바꿈
const projects = [...document.querySelectorAll('.project')];
const now = document.querySelector('.now');
const num = now.querySelector('.now-num'), name = now.querySelector('.now-name');
now.querySelector('.now-total').textContent = '/ ' + String(projects.length).padStart(2, '0');
const root = document.documentElement;
let current = null;

const active = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting || e.target === current) return;
  current?.classList.remove('active');
  current = e.target;
  current.classList.add('active');
  root.style.setProperty('--accent', current.dataset.accent);
  num.textContent = String(projects.indexOf(current) + 1).padStart(2, '0');
  name.textContent = current.querySelector('h3').firstChild.textContent.trim();
  now.classList.remove('flip'); void now.offsetWidth; now.classList.add('flip');
}), { rootMargin: '-45% 0px -45% 0px' });
projects.forEach(p => active.observe(p));

// 프로젝트 구간 안에서만 표시, 상단 진행 막대
const bar = document.querySelector('.progress span');
const work = document.getElementById('work');
const onScroll = () => {
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  const r = work.getBoundingClientRect();
  now.classList.toggle('show', r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// PC: 휠·키 한 번에 한 화면씩 이동 (휴대폰·태블릿 세로는 자유 스크롤)
const pages = [document.querySelector('.hero'), ...projects, document.querySelector('footer')];
const desktop = matchMedia('(min-width: 821px)');
let lock = false;
const currentPage = () => {
  // 화면 위쪽 1/3 지점을 지난 마지막 페이지가 현재
  if (scrollY + innerHeight >= root.scrollHeight - 2) return pages.length - 1; // 맨 아래면 연락처
  let i = 0;
  pages.forEach((p, k) => { if (p.getBoundingClientRect().top <= innerHeight / 3) i = k; });
  return i;
};
const go = dir => {
  const next = Math.max(0, Math.min(pages.length - 1, currentPage() + dir));
  lock = true;
  pages[next].scrollIntoView({ behavior: 'smooth', block: next === pages.length - 1 ? 'end' : 'start' });
  setTimeout(() => { lock = false; }, 800);
};
addEventListener('wheel', e => {
  if (!desktop.matches || e.ctrlKey || Math.abs(e.deltaY) < 4) return;
  e.preventDefault();
  if (!lock) go(e.deltaY > 0 ? 1 : -1);
}, { passive: false });
addEventListener('keydown', e => {
  if (!desktop.matches || e.target.closest('input,textarea')) return;
  const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (!dir) return;
  e.preventDefault();
  if (!lock) go(dir);
});

// 한국어 / English 전환: data-en 이 붙은 요소만 바꿈 (장면 목업은 실제 화면이라 한국어 유지)
const i18n = [...document.querySelectorAll('[data-en]')];
i18n.forEach(el => { el.dataset.ko = el.innerHTML; });
const langBtn = document.querySelector('.lang');
const setLang = lang => {
  i18n.forEach(el => { el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.ko; });
  root.lang = lang;
  langBtn.querySelector('.ko').classList.toggle('on', lang !== 'en');
  langBtn.querySelector('.en').classList.toggle('on', lang === 'en');
  if (current) name.textContent = current.querySelector('h3').firstChild.textContent.trim();
  try { localStorage.setItem('lang', lang); } catch {}
};
langBtn.addEventListener('click', () => setLang(root.lang === 'en' ? 'ko' : 'en'));
const saved = new URLSearchParams(location.search).get('lang') || (() => { try { return localStorage.getItem('lang'); } catch { return null; } })();
if (saved === 'en' || (!saved && !navigator.language.startsWith('ko'))) setLang('en');
