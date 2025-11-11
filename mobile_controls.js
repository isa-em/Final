// ===== MODO CELULAR - mobile_controls.js =====
// Añade controles táctiles sin reemplazar código existente.
// Busca el canvas y añade listeners que simulan el mouse y la tecla espacio.

(function(){
  // Evitar doble carga
  if (window._nutripet_mobile_controls_added) return;
  window._nutripet_mobile_controls_added = true;

  function isMobile() {
    return /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent) || ('ontouchstart' in window);
  }

  if (!isMobile()) return;

  // Crear contenedor si no existe
  const container = document.createElement('div');
  container.className = 'mobile-controls';
  container.innerHTML = `
    <div class="left-group">
      <button id="btn-left" class="control-btn" aria-label="Mover izquierda"><span class="label">⬅️</span></button>
      <button id="btn-right" class="control-btn" aria-label="Mover derecha"><span class="label">➡️</span></button>
    </div>
    <div class="right-group">
      <button id="btn-shoot" class="control-btn" aria-label="Disparar"><span class="label">🎯</span></button>
    </div>
  `;
  // Append to body
  document.body.appendChild(container);

  const canvas = document.querySelector('canvas') || document.querySelector('#gameCanvas');

  function simulateMouseMoveOnCanvas(direction) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = direction === 'left' ? (rect.left + rect.width * 0.25) : (rect.left + rect.width * 0.75);
    const clientY = rect.top + rect.height / 2;
    const ev = new MouseEvent('mousemove', { bubbles: true, cancelable: true, clientX, clientY });
    canvas.dispatchEvent(ev);
  }

  function simulateSpacePress() {
    // key ' ' or 'Space' - dispatch both keydown and keyup
    const kd = new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true });
    document.dispatchEvent(kd);
    setTimeout(()=> {
      const ku = new KeyboardEvent('keyup', { key: ' ', code: 'Space', bubbles: true });
      document.dispatchEvent(ku);
    }, 80);
  }

  // Movement continuous while touch held
  let leftHeld = false, rightHeld = false;
  let rafId = null;

  function continuousMoveLoop() {
    if (leftHeld) simulateMouseMoveOnCanvas('left');
    if (rightHeld) simulateMouseMoveOnCanvas('right');
    if (leftHeld || rightHeld) rafId = requestAnimationFrame(continuousMoveLoop);
    else rafId = null;
  }

  function bindButton(id, onStart, onEnd) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', function(e){ e.preventDefault(); onStart(); }, {passive:false});
    el.addEventListener('touchend', function(e){ e.preventDefault(); onEnd(); }, {passive:false});
    // mouse fallback for testing on desktop
    el.addEventListener('mousedown', function(e){ e.preventDefault(); onStart(); });
    el.addEventListener('mouseup', function(e){ e.preventDefault(); onEnd(); });
    el.addEventListener('mouseleave', function(e){ e.preventDefault(); onEnd(); });
  }

  bindButton('btn-left', ()=> {
    leftHeld = true;
    if (!rafId) continuousMoveLoop();
  }, ()=> {
    leftHeld = false;
  });

  bindButton('btn-right', ()=> {
    rightHeld = true;
    if (!rafId) continuousMoveLoop();
  }, ()=> {
    rightHeld = false;
  });

  const shootBtn = document.getElementById('btn-shoot');
  if (shootBtn) {
    shootBtn.addEventListener('touchstart', function(e){ e.preventDefault(); simulateSpacePress(); }, {passive:false});
    shootBtn.addEventListener('mousedown', function(e){ e.preventDefault(); simulateSpacePress(); });
  }

  // Accessibility: expose a small hint in console
  console.log('NutriPet: Mobile controls active.');
})();
