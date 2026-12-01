// nav.js — Hamburger nav drawer
(function () {
  var btn     = document.getElementById('hamburger-btn');
  var drawer  = document.getElementById('nav-drawer');
  var overlay = document.getElementById('nav-drawer-overlay');
  var close   = document.getElementById('nav-drawer-close');
  if (!btn) return;

  function open()  { drawer.classList.add('open'); overlay.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function shut()  { drawer.classList.remove('open'); overlay.classList.remove('open'); document.body.style.overflow = ''; }

  btn.addEventListener('click', open);
  close.addEventListener('click', shut);
  overlay.addEventListener('click', shut);
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape') shut(); });
})();
