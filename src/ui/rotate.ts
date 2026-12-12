import en from '../../data/strings/en.json' with { type: 'json' };
import pt from '../../data/strings/pt-BR.json' with { type: 'json' };
import '../input/touch.css';

/** Hold first load in portrait. Returning to landscape keeps an interrupted run paused. */
export function landscapeGuard(portuguese:boolean) {
  document.documentElement.lang = portuguese ? 'pt-BR' : 'en';
  const media = matchMedia('(orientation: portrait)');
  const labels = (portuguese ? pt : en).touch;
  const guard = document.createElement('dialog');
  guard.id = 'rotate';
  guard.setAttribute('aria-labelledby','turn-phone');
  guard.innerHTML = `<div class="rotation-art" aria-hidden="true">
    <svg viewBox="0 0 160 124" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">
      <rect x="53" y="8" width="54" height="97" rx="9" opacity=".33" stroke-dasharray="5 9"/>
      <path d="M20 58A59 59 0 0 1 124 23m-1-17 4 21-21-1" stroke="#ff5847"/>
      <g transform="rotate(-8 80 77)">
        <rect x="18" y="45" width="124" height="66" rx="11" fill="#151515"/>
        <path d="M129 72v12"/><path d="M44 75q2 7 11 7h42q9 0 11-7" stroke="#ff5847"/>
        <circle cx="58" cy="91" r="2"/><circle cx="94" cy="91" r="2"/>
      </g>
    </svg></div>
    <h2 id="turn-phone">${labels.rotate}</h2><p>${labels.turn}</p>`;
  guard.oncancel = e => e.preventDefault();
  document.body.append(guard);
  return new Promise<void>(resolve => {
    function orient() {
      document.body.toggleAttribute('data-portrait',media.matches);
      if (media.matches) {
        if (!document.querySelector('dialog[open]')) document.querySelector<HTMLButtonElement>('#session .break')?.click();
        if (!guard.open) guard.showModal();
      } else {
        guard.close();
        resolve();
      }
    }
    media.addEventListener('change',orient);
    orient();
  });
}
