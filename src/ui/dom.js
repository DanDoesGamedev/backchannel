// Tiny DOM builder. Text always goes in as text nodes, never as HTML.
export const $ = (s, r = document) => r.querySelector(s);
export const kidsOf = kids => kids.flat(Infinity).filter(k => k != null && k !== false);
export const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kidsOf(kids));
  return e;
};
