/** Use native buttons and dialog focus. A gamepad acts on the same active element as a keyboard. */
export function menuInput(dialog: HTMLDialogElement, interact: () => void) {
  const items = [...document.querySelectorAll<HTMLElement>('#title button, #title input')];

  function navigate(key: string) {
    const skip = document.querySelector<HTMLElement>('#intro button');
    if (skip) {
      if (key === 'Enter' || key === 'Escape') skip.click();
      return;
    }
    const current = document.activeElement;
    if (key === 'Escape') {
      dialog.close();
    } else if (key === 'Enter') {
      if (current instanceof HTMLButtonElement) current.click();
      else if (current === document.body) items[0]?.click();
    } else if (dialog.open) {
      dialog.scrollBy(0, key === 'ArrowUp' ? -60 : 60);
    } else if (current instanceof HTMLInputElement && ['ArrowLeft', 'ArrowRight'].includes(key)) {
      if (key === 'ArrowLeft') current.stepDown(5);
      else current.stepUp(5);
      current.dispatchEvent(new Event('input'));
    } else {
      const index = items.findIndex(item => item === current);
      const offset = key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1;
      items[index < 0 ? 0 : (items.length + index + offset) % items.length]?.focus();
    }
  }

  window.addEventListener('keydown', event => {
    if (document.querySelector('#intro')) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key.startsWith('Arrow') || (event.key === 'Enter' && document.activeElement === document.body)) {
      event.preventDefault();
      navigate(event.key);
    }
  });
  window.addEventListener('pointerdown', () => document.body.classList.remove('gamepad'));

  // Poll only while connected and latch until each direction or button releases.
  let last: string | undefined;
  let polling = false;
  function poll() {
    let pad: Gamepad | null | undefined;
    try {
      pad = Array.from(navigator.getGamepads()).find(pad => pad?.mapping === 'standard');
    } catch {
      // A browser permissions policy can disable gamepads inside an embedded playtest.
      return;
    }
    polling = !!pad;
    if (!pad) {
      last = undefined;
      return;
    }
    const [x = 0, y = 0] = pad.axes;
    const held = (button: number) => pad.buttons[button]?.pressed;
    const key = held(0) ? 'Enter' : held(1) ? 'Escape'
      : held(12) || y < -0.6 ? 'ArrowUp' : held(13) || y > 0.6 ? 'ArrowDown'
      : held(14) || x < -0.6 ? 'ArrowLeft' : held(15) || x > 0.6 ? 'ArrowRight' : undefined;
    if (key && key !== last && document.hasFocus()) {
      document.body.classList.add('gamepad');
      if (key !== 'Enter' || !document.activeElement?.matches('[data-toggle-music]')) interact();
      navigate(key);
    }
    last = key;
    requestAnimationFrame(poll);
  }
  if ('getGamepads' in navigator) {
    window.addEventListener('gamepadconnected', () => { if (!polling) poll(); });
    poll();
  }
}
