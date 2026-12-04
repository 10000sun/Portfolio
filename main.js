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
  name.textContent = current.dataset.name;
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
