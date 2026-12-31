(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Copy buttons
  const live = document.body.appendChild(Object.assign(document.createElement('p'), { className: 'sr' })); live.setAttribute('role', 'status');
  $$('.copy').forEach(b => { const label = $('span', b), was = label.textContent; let t;
    b.addEventListener('click', async () => { const text = document.getElementById(b.dataset.copy).textContent.trim(); let ok = true;
      try { await navigator.clipboard.writeText(text); } catch { const a = document.body.appendChild(Object.assign(document.createElement('textarea'), { value: text })); a.style.cssText = 'position:fixed;opacity:0'; a.select(); ok = document.execCommand('copy'); a.remove(); b.focus(); }
      label.textContent = ok ? 'Copied' : 'Select it by hand'; live.textContent = label.textContent; b.classList.toggle('ok', ok); clearTimeout(t); t = setTimeout(() => { label.textContent = was; live.textContent = ''; b.classList.remove('ok'); }, 1800); }); });

  // The previews play only while you can see them, and not at all if you asked for less motion
  const vids = $$('video[data-auto]');
  if (still) vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  else { const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .25 }); vids.forEach(v => io.observe(v)); }

  // Where you are in the detail sheet
  const nav = $('.snav'); if (nav) { const links = $$('a', nav), secs = links.map(a => $(a.hash));
    const mark = () => { let i = -1; secs.forEach((s, j) => { if (s && s.getBoundingClientRect().top < innerHeight * .35) i = j; });
      links.forEach((a, j) => { const on = j === i; if (on === a.classList.contains('on')) return; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
        if (on) { const box = a.parentElement; box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2, behavior: still ? 'auto' : 'smooth' }); } }); };
    addEventListener('scroll', mark, { passive: true }); mark(); }
})();
