document.documentElement.classList.add('js');

// Nav scroll + transparency on hero
const nav = document.querySelector('.nav');
const hasTransparent = nav && nav.classList.contains('transparent');
function updateNav(){
  if(!nav) return;
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 40);
  if(hasTransparent){
    if(y > 40) nav.classList.remove('transparent');
    else nav.classList.add('transparent');
  }
}
window.addEventListener('scroll', updateNav);
updateNav();

// Cycling hero (homepage only)
const bgs = document.querySelectorAll('.home-hero-bg');
const rots = document.querySelectorAll('.hero-rot');
const cityItems = document.querySelectorAll('.hero-city-item');
const bars = document.querySelectorAll('.hero-progress .bar');
if (bgs.length) {
  let idx = 0;
  function go(next){
    bgs.forEach(b=>b.classList.remove('on'));
    rots.forEach(r=>r.classList.remove('on'));
    cityItems.forEach(c=>c.classList.remove('on'));
    bars.forEach(b=>b.classList.remove('on'));
    idx = (next + bgs.length) % bgs.length;
    bgs[idx].classList.add('on');
    rots[idx].classList.add('on');
    cityItems[idx].classList.add('on');
    bars[idx].classList.add('on');
  }
  let timer = setInterval(() => go(idx + 1), 6000);
  bars.forEach(b => b.addEventListener('click', () => {
    clearInterval(timer);
    go(parseInt(b.dataset.i));
    timer = setInterval(() => go(idx + 1), 6000);
  }));
}

// Business tabs
document.querySelectorAll('.biz-tab').forEach(t => {
  t.addEventListener('click', () => {
    document.querySelectorAll('.biz-tab').forEach(x => x.classList.remove('on'));
    document.querySelectorAll('.biz-list').forEach(x => x.classList.remove('on'));
    t.classList.add('on');
    const target = document.getElementById('list-' + t.dataset.tab);
    if (target) target.classList.add('on');
  });
});

// Reveal animations
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
