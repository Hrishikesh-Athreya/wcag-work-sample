// home.js
const $ = (s, r=document) => r.querySelector(s);

// Announcer + toast (non-essential info)
const announce = (msg) => { 
  const el = $('#announce'); 
  el.textContent = ''; 
  setTimeout(()=> el.textContent = msg, 10); 
};

const toast = (msg) => {
  const t = $('#toast'); 
  t.textContent = msg; 
  t.hidden = false;
  // Force reflow to restart animation if called twice quickly
  void t.offsetWidth; 
  t.classList.remove('show'); 
  void t.offsetWidth; 
  t.classList.add('show');
  // Hide after animation
  setTimeout(()=>{ 
    t.hidden = true; 
    t.classList.remove('show'); 
  }, 2400);
};

// Theme toggle with aria-pressed
const themeBtn = $('#themeToggle');
themeBtn?.addEventListener('click', () => {
  const next = document.body.getAttribute('data-theme') === 'hc' ? 'default' : 'hc';
  const isHC = next === 'hc';
  
  document.body.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  themeBtn.setAttribute('aria-pressed', isHC);
  
  announce(isHC ? 'High contrast theme enabled' : 'High contrast theme disabled');
  toast(isHC ? 'High contrast enabled' : 'High contrast disabled');
});

// Reduced motion toggle with aria-pressed
const motionBtn = $('#motionToggle');
motionBtn?.addEventListener('click', () => {
  const on = document.body.toggleAttribute('data-reduce-motion');
  localStorage.setItem('reduceMotion', on ? 'true' : 'false');
  motionBtn.setAttribute('aria-pressed', on);
  
  announce(on ? 'Reduced motion enabled' : 'Reduced motion disabled');
  toast(on ? 'Motion reduced' : 'Motion restored');
});

// Persist theme and reduced motion on load
document.addEventListener('DOMContentLoaded', () => {
  // Restore theme
  const saved = localStorage.getItem('theme'); 
  if(saved) {
    document.body.setAttribute('data-theme', saved);
    if(themeBtn) themeBtn.setAttribute('aria-pressed', saved === 'hc');
  }
  
  // Restore reduced motion preference
  const motion = localStorage.getItem('reduceMotion');
  if(motion === 'true') {
    document.body.setAttribute('data-reduce-motion', '');
    if(motionBtn) motionBtn.setAttribute('aria-pressed', 'true');
  }
  
  // Also respect OS preference for reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(prefersReducedMotion && motion !== 'false') {
    document.body.setAttribute('data-reduce-motion', '');
    if(motionBtn) motionBtn.setAttribute('aria-pressed', 'true');
  }
});

// Dismissible banner with safe animation and focus management
$('#dismissBanner')?.addEventListener('click', (e) => {
  const b = $('#banner'); 
  const btn = e.currentTarget;
  
  b.classList.add('closing');
  
  // Disable button during animation to prevent double-clicks
  btn.disabled = true;
  
  // After the animation ends, remove banner and manage focus
  setTimeout(()=>{
    b.remove();
    
    // Move focus to the main heading
    const h1 = $('#welcome'); 
    h1.setAttribute('tabindex', '-1'); 
    h1.focus();
    
    // Remove tabindex after blur so it doesn't stay in tab order
    h1.addEventListener('blur', () => {
      h1.removeAttribute('tabindex');
    }, { once: true });
    
    announce('Announcement dismissed');
    toast('Banner dismissed');
  }, 200);
});

// Smooth scroll with reduced motion support (for back to top link)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if(targetId === '#') return; // Skip empty hash links
    
    const target = document.querySelector(targetId);
    if(!target) return;
    
    e.preventDefault();
    
    // Check if reduced motion is enabled
    const reducedMotion = document.body.hasAttribute('data-reduce-motion') || 
                          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
    
    // Set focus to target if it's focusable or make it temporarily focusable
    if(target.hasAttribute('tabindex')) {
      target.focus();
    } else {
      target.setAttribute('tabindex', '-1');
      target.focus();
      target.addEventListener('blur', () => {
        target.removeAttribute('tabindex');
      }, { once: true });
    }
  });
});

// Keyboard shortcuts (optional enhancement)
document.addEventListener('keydown', (e) => {
  // Alt+H for home
  if(e.altKey && e.key === 'h') {
    e.preventDefault();
    window.location.href = 'index.html';
  }
  
  // Alt+S for search/catalog
  if(e.altKey && e.key === 's') {
    e.preventDefault();
    window.location.href = 'catalog.html';
  }
});