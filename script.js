(function(){
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const body = document.body;

  // Loader
  window.addEventListener('load', () => setTimeout(() => $('#pageLoader')?.classList.add('done'), 450));

  // Theme
  const themeBtn = $('#themeBtn');
  const themeUse = $('#themeIcon use');
  function applyTheme(mode){
    body.classList.toggle('dark', mode === 'dark');
    localStorage.setItem('selma-theme', mode);
    if(themeUse) themeUse.setAttribute('href', mode === 'dark' ? '#i-sun' : '#i-moon');
  }
  let saved = localStorage.getItem('selma-theme');
  if(!saved) saved = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(saved);
  themeBtn?.addEventListener('click', () => applyTheme(body.classList.contains('dark') ? 'light' : 'dark'));

  // Mobile menu — all references live in this scope, no stale ReferenceError.
  const menu = $('#mobileMenu');
  const backdrop = $('#mobileBackdrop');
  const openBtn = $('#menuBtn');
  const closeBtn = $('#mobileClose');
  function openMenu(){
    if(!menu) return;
    menu.classList.add('open');
    backdrop?.classList.add('open');
    menu.setAttribute('aria-hidden','false');
    body.style.overflow = 'hidden';
  }
  function closeMenu(){
    if(!menu) return;
    menu.classList.remove('open');
    backdrop?.classList.remove('open');
    menu.setAttribute('aria-hidden','true');
    body.style.overflow = '';
  }
  openBtn?.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', closeMenu);
  backdrop?.addEventListener('click', closeMenu);
  $$('.mobile-links a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if(window.innerWidth > 980) closeMenu(); }, {passive:true});

  // Project filters
  const filterButtons = $$('.filter-btn');
  const projects = $$('.project-card');
  filterButtons.forEach(btn => btn.addEventListener('click', () => {
    filterButtons.forEach(x => x.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    projects.forEach(p => p.classList.toggle('hidden', !(f === 'all' || p.dataset.category === f)));
  }));

  // Clicking a project image opens the same existing project URL from its visible "مشاهده سایت" link.
  $$('.project-image').forEach(box => {
    box.addEventListener('click', () => {
      const link = box.parentElement?.querySelector('.project-links a[href]');
      if(!link || !link.href || link.getAttribute('href') === '#') return;
      window.open(link.href, '_blank', 'noopener,noreferrer');
    });
  });

  // Scroll progress + back to top + active nav
  const progress = $('#scrollProgress');
  const back = $('#backTop');
  const navLinks = $$('.nav-link');
  const sections = $$('section[id]');
  function onScroll(){
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if(progress) progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    back?.classList.toggle('show', window.scrollY > 550);
    let current = 'home';
    sections.forEach(s => { if(window.scrollY >= s.offsetTop - 220) current = s.id; });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  back?.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));

  // Reveal animation
  const reveal = $$('.reveal');
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if(entry.isIntersecting){
        const parent = entry.target.parentElement;
        const siblings = parent ? Array.from(parent.querySelectorAll(':scope > .reveal')) : [];
        const index = Math.max(0, siblings.indexOf(entry.target));
        entry.target.style.setProperty('--delay', (index * 70) + 'ms');
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    }), {threshold:.12, rootMargin:'0px 0px -7% 0px'});
    reveal.forEach(el => io.observe(el));
  } else reveal.forEach(el => el.classList.add('visible'));

  // Cursor glow — desktop only
  const glow = $('#cursorGlow');
  if(glow && window.matchMedia?.('(pointer:fine)').matches){
    let x = innerWidth/2, y = innerHeight/2, tx = x, ty = y;
    window.addEventListener('pointermove', e => { tx=e.clientX; ty=e.clientY; glow.style.opacity=''; }, {passive:true});
    window.addEventListener('pointerleave', () => glow.style.opacity='0', {passive:true});
    function loop(){
      x += (tx-x)*.09; y += (ty-y)*.09;
      glow.style.left = x+'px'; glow.style.top = y+'px';
      requestAnimationFrame(loop);
    }
    loop();
  }

  // Magnetic buttons — desktop only
  if(window.matchMedia?.('(pointer:fine)').matches){
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r=el.getBoundingClientRect();
        el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.08}px,${(e.clientY-r.top-r.height/2)*.08}px)`;
      });
      el.addEventListener('pointerleave', () => el.style.transform='');
    });
  }

  // Subtle profile tilt — the image itself never rotates.
  const card = $('#tiltCard');
  if(card && window.matchMedia?.('(pointer:fine)').matches){
    card.addEventListener('pointermove', e => {
      const r=card.getBoundingClientRect();
      const rx=((e.clientY-r.top)/r.height-.5)*-7;
      const ry=((e.clientX-r.left)/r.width-.5)*9;
      card.style.transform=`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
    });
    card.addEventListener('pointerleave', () => card.style.transform='');
  }

  // Local-file friendly smooth anchor scrolling
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id=a.getAttribute('href');
    if(id && id.length>1){
      const target=$(id);
      if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth',block:'start'}); }
    }
  }));
})();
