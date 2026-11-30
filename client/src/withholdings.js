/**
 * Find every place a payload declines to tell you something.
 *
 * THE RULE THIS IMPLEMENTS. A measurement that was taken and deliberately not published
 * must never reach a reader as a zero, an empty list or a flat reading. On a terminal
 * those are indistinguishable from a real nil result, which is how "where is the
 * opportunity in Europe?" gets answered with an empty table that reads as "there isn't
 * any".
 *
 * So anything that renders a payload has to ask this first, and print what it finds in the
 * place the figure would have gone.
 *
 * It is deliberately generous: it walks the whole payload rather than naming the fields it
 * expects, because the shape that matters is the one a future edition introduces.
 */

const DECLINING = /\b(withheld|withhold|declin|not published|refus|suppress)/i;

/** @returns {{at: string, kind: string, detail: string}[]} */
export function withholdings(payload) {
  const found = [];
  const seen = new WeakSet();

  const walk = (node, at) => {
    if (node === null || typeof node !== 'object') return;
    if (seen.has(node)) return;
    seen.add(node);

    if (Array.isArray(node)) {
      node.forEach((v, i) => walk(v, `${at}[${i}]`));
      return;
    }

    for (const [k, v] of Object.entries(node)) {
      const here = at ? `${at}.${k}` : k;

      // An explicit list of withheld subjects.
      if (k === 'withheld' && Array.isArray(v) && v.length) {
        for (const [i, subject] of v.entries()) {
          found.push({ at: `${here}[${i}]`, kind: 'withheld', detail: describe(subject) });
        }
        continue;
      }

      // A state or flag that says so.
      if (v === 'withheld' || (k === 'withheld' && v === true)) {
        found.push({ at: here, kind: 'withheld', detail: noteNear(node) || 'declared withheld' });
        continue;
      }

      // Prose that says so — a reason, a note, an explanation of an absence.
      if (typeof v === 'string' && DECLINING.test(v) && v.length > 12) {
        found.push({ at: here, kind: 'note', detail: v.trim() });
        continue;
      }

      walk(v, here);
    }
  };

  walk(payload, '');
  return found;
}

const describe = (s) =>
  s && typeof s === 'object'
    ? Object.entries(s)
        .filter(([, v]) => typeof v === 'string' || typeof v === 'number')
        .map(([k, v]) => `${k}=${v}`)
        .join(' · ') || JSON.stringify(s)
    : String(s);

const noteNear = (node) =>
  ['withheld_reason', 'reason', 'note', 'detail'].map((k) => node[k]).find((v) => typeof v === 'string') || null;

/**
 * Is an empty list empty because nothing matched, or because something was declined?
 *
 * Never print "(none)" without asking. `{ count: null, movers: [] }` carrying a note is a
 * refusal wearing a nil result's clothes.
 */
export function explainEmpty(payload, listKey) {
  const w = withholdings(payload);
  if (w.length) return { empty: 'declined', because: w.map((x) => x.detail) };
  const count = payload?.count ?? payload?.[`n_${listKey}`] ?? null;
  if (count === null && payload && typeof payload === 'object' && listKey in payload) {
    return { empty: 'unexplained', because: ['the list is empty and the payload states no count — do not read this as a zero'] };
  }
  return { empty: 'no match', because: [] };
}
