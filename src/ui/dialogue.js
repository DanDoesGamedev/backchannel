// Dialogue box: commanders speak in turn at the foot of the screen. Tap, Enter or Space moves on.
import { h } from './dom.js';

let open = null;
export const closeDialogue = () => open?.(true);
export const dialogueOpen = () => !!open;

// beats: [{ bust: () => element, name, text, side: 'left'|'right', show?: () => void }]
export function dialogue(host, beats, { skipLabel = 'Skip all', lastLabel = 'Done', onStep } = {}) {
  closeDialogue();
  return new Promise(done => {
    let i = 0;
    const face = h('div', { class: 'face' }), name = h('b', {}), said = h('p', {}), go = h('button', { type: 'button', class: 'go' }), skip = h('button', { type: 'button', class: 'ghost' }, skipLabel);
    const box = h('div', { class: 'dialogue', role: 'dialog', 'aria-label': 'Commanders talking' }, face, h('div', { class: 'speech', 'aria-live': 'polite' }, name, said), h('div', { class: 'row' }, beats.length > 1 && skip, go));
    const end = () => { if (open !== end) return; open = null; box.remove(); done(); };
    const step = () => {
      if (i >= beats.length) return end();
      const b = beats[i++];
      box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
      box.classList.toggle('right', b.side === 'right');
      face.replaceChildren(b.bust()); name.textContent = b.name; said.textContent = b.text;
      go.textContent = i < beats.length ? 'Next' : lastLabel;
      b.show?.(); onStep?.();
    };
    box.addEventListener('click', e => { if (e.target.closest('button') === skip) end(); else step(); });
    open = end; host.append(box); step(); go.focus({ preventScroll: true });
  });
}
