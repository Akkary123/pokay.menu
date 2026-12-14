/** Helpers that turn menu items + selections into cart lines. */

export const needsConfiguration = (item) => Boolean(item.options?.some((g) => g.min > 0));

export function quickLine(item, name) {
  return { itemId: item.id, name, unitPrice: item.price, qty: 1, choices: [], addOns: [], note: '' };
}

/** Is a group's selection complete? */
export const groupSatisfied = (group, selected = []) => selected.length >= group.min && selected.length <= group.max;

export function buildLine({ item, name, groups, selections, addOns, qty, note, tm }) {
  const choices = groups.flatMap((g) =>
    (selections[g.id] || []).map((cid) => {
      const c = g.choices.find((x) => x.id === cid);
      return { group: g.title, name: c.name, price: c.price || 0 };
    }),
  );
  const extras = addOns.map((a) => ({ id: a.id, name: tm ? tm(a) : a.name, price: a.price }));
  const unitPrice = item.price + choices.reduce((n, c) => n + c.price, 0) + extras.reduce((n, a) => n + a.price, 0);
  return { itemId: item.id, name, unitPrice, qty, choices, addOns: extras, note: note.trim() };
}
