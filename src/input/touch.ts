import { action, type Actions } from './actions.ts';
import en from '../../data/strings/en.json' with { type: 'json' };
import pt from '../../data/strings/pt-BR.json' with { type: 'json' };
import './touch.css';

const moves = { w:action.trick, a:action.spinLeft, s:action.ollie, d:action.spinRight };
export function radial(dx:number, dy:number, travel:number) {
  const length = Math.hypot(dx,dy);
  const amount = Math.max(length,travel);
  const x = dx/amount, y = dy/amount;
  if (length < travel * .19) return { x:0, y:0, mask:0 };
  // Resolve the circular Capy Casino stick into eight directions for the trick buffer.
  const horizontal = Math.abs(dx) > length * .38;
  const vertical = Math.abs(dy) > length * .38;
  return { x, y, mask:(horizontal ? dx < 0 ? action.left : action.right : 0)
    | (vertical ? dy < 0 ? action.push : action.brake : 0) };
}

// Watch all touches so a second finger on a control cancels a tap in the scene.
function doubleTap(signal: AbortSignal, cycleCamera: () => void) {
  const options = { capture:true, passive:true, signal };
  const blocked = (el: Element | null) => !el || !!el.closest('button, dialog, select, input, a, #touch-controls, #boarding');
  let down: PointerEvent | undefined;
  let first: PointerEvent | undefined;
  function clear() { down = first = undefined; }
  const moved = (a: PointerEvent,b: PointerEvent) => Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  window.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !e.isPrimary || !(e.target instanceof Element) || blocked(e.target)) return clear();
    down = e;
  }, options);
  window.addEventListener('pointermove', e => {
    if (down && down.pointerId === e.pointerId && moved(down,e) > 14) clear();
  }, options);
  window.addEventListener('pointerup', e => {
    if (!down || e.pointerId !== down.pointerId || e.timeStamp-down.timeStamp > 275 ||
        moved(down,e) > 14 || blocked(document.elementFromPoint(e.clientX,e.clientY))) return clear();
    down = undefined;
    if (first && e.timeStamp-first.timeStamp <= 350 && moved(first,e) <= 36) {
      clear();
      cycleCamera();
    } else first = e;
  }, options);
  window.addEventListener('pointercancel', clear, options);
  return clear;
}

export function bindTouch(input:Actions, signal:AbortSignal, portuguese:boolean, cycleCamera:()=>void) {
  const clearTaps = doubleTap(signal,cycleCamera);
  const labels = (portuguese ? pt : en).touch;
  const root = document.createElement('div');
  root.id = 'touch-controls';
  root.innerHTML = `<button id="stick" aria-label="${labels.move}"><i></i></button>
    <div id="trick-pad">${(Object.keys(moves) as (keyof typeof moves)[]).map(k =>
      `<button data-touch="${k}" aria-label="${labels[k]}"><b>${k.toUpperCase()}</b><small>${labels[k]}</small></button>`).join('')}</div>`;
  document.body.append(root);
  const stick = root.querySelector<HTMLButtonElement>('#stick')!;
  const keys = [...root.querySelectorAll<HTMLButtonElement>('[data-touch]')];
  const owners = new Map<number,HTMLButtonElement>();
  let thumb: {id:number;x:number;y:number;radius:number} | undefined;
  let direction = 0;
  const mask = (el: HTMLButtonElement) => moves[el.dataset.touch as keyof typeof moves];
  function sync() {
    let held = direction;
    for (const key of owners.values()) held |= mask(key);
    for (const key of keys) key.classList.toggle('held',!!(held & mask(key)));
    input.touch(held);
  }
  function position(e:PointerEvent) {
    if (!thumb || thumb.id !== e.pointerId) return;
    const { x, y, mask } = radial(e.clientX-thumb.x,e.clientY-thumb.y,thumb.radius);
    direction = mask;
    stick.style.setProperty('--thumb-x', x*thumb.radius+'px');
    stick.style.setProperty('--thumb-y', y*thumb.radius+'px');
    sync();
  }
  function center() {
    thumb = undefined;
    direction = 0;
    stick.style.removeProperty('--thumb-x');
    stick.style.removeProperty('--thumb-y');
    stick.classList.remove('held');
  }
  stick.onpointerdown = e => {
    if (thumb || e.button !== 0) return;
    e.preventDefault();
    stick.setPointerCapture(e.pointerId);
    const box = stick.getBoundingClientRect();
    const x = box.left+box.width/2, y = box.top+box.height/2;
    const centered = Math.hypot(e.clientX-x,e.clientY-y) < box.width*.18;
    thumb = { id:e.pointerId,x:centered ? e.clientX : x,y:centered ? e.clientY : y,radius:box.width*.29 };
    stick.classList.add('held');
    position(e);
  };
  stick.onpointermove = position;
  for (const key of keys) {
    key.onpointerdown = e => {
      if (e.button !== 0) return;
      e.preventDefault();
      key.setPointerCapture(e.pointerId);
      owners.set(e.pointerId,key);
      sync();
    };
    // The same thumb can roll from S to W before the board reaches the apex.
    key.onpointermove = e => {
      if (!owners.has(e.pointerId)) return;
      const next = document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLButtonElement>('[data-touch]');
      if (next && root.contains(next) && next !== owners.get(e.pointerId)) {
        owners.set(e.pointerId,next);
        sync();
      }
    };
  }
  function release(e:PointerEvent) {
    if (thumb?.id === e.pointerId) center();
    else if (!owners.delete(e.pointerId)) return;
    sync();
  }
  function reset() {
    clearTaps();
    owners.clear();
    center();
    sync();
  }
  root.onpointerup = root.onpointercancel = root.onlostpointercapture = release;
  root.oncontextmenu = e => e.preventDefault();
  root.onclick = e => e.stopPropagation();
  window.addEventListener('blur',reset,{signal});
  document.addEventListener('visibilitychange',reset,{signal});
  window.addEventListener('resize',reset,{signal});
  signal.addEventListener('abort',() => { reset(); root.remove(); },{once:true});
  return reset;
}
