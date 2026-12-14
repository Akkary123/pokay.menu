import raw from '../data/menu.json';
import imageMeta from '../data/image-meta.json';

/** Restaurant facts. Sources: Omega menu branch record + POKAY Instagram bio. */
export const restaurant = {
  name: 'POKAY',
  street: 'Main Road, Facing St Joseph Church',
  city: 'Zgharta',
  country: 'Lebanon',
  phone: '71 669 889',
  phoneHref: 'tel:+96171669889',
  email: 'pokayehden@gmail.com',
  hours: { open: '12:00', close: '00:00' }, // Instagram bio: "12:00PM - 12:00AM"
  instagram: 'https://www.instagram.com/pokay.lb/',
  instagramHandle: '@pokay.lb',
  mapsHref: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('POKAY Main Road Zgharta Lebanon'),
};

export const currency = raw.currency;

/** Image helpers — photos live in /public/menu as WebP renditions. */
export function itemImage(item) {
  if (!item?.img) return null;
  const meta = imageMeta[`item-${item.id}`] || {};
  return {
    src: `/menu/item-${item.id}-640.webp`,
    srcSet: `/menu/item-${item.id}-640.webp 640w, /menu/item-${item.id}-1280.webp 1280w`,
    large: `/menu/item-${item.id}-1280.webp`,
    width: meta.w,
    height: meta.h,
    lowRes: (meta.w || 0) < 520,
  };
}

const byId = new Map();
for (const s of raw.sections) for (const i of s.items) byId.set(i.id, { ...i, sectionId: s.id, image: itemImage(i) });

export const getItem = (id) => byId.get(id);

/** Sections, in display order, with items split into photographed and listed. */
export const sections = raw.sections.map((s, index) => {
  const items = s.items.map((i) => byId.get(i.id));
  return {
    ...s,
    index: index + 1,
    items,
    photographed: items.filter((i) => i.image),
    listed: items.filter((i) => !i.image),
    subgroups: s.subgroups?.map((g) => ({ ...g, items: g.itemIds.map((id) => items.find((i) => i.id === id)) })),
    addOns: (s.addOnGroups || []).map((key) => {
      const g = raw.addOnGroups[key];
      return { id: key, title: g.title, max: g.max, items: g.itemIds.map((id) => ({ ...byId.get(id), label: g.label || byId.get(id).name })) };
    }),
  };
});

export const sectionById = Object.fromEntries(sections.map((s) => [s.id, s]));

/** Items carrying POS flags (POPULAR / NEWITEM). Empty today — the existing menu sets none. */
export const flaggedItems = sections.flatMap((s) => s.items).filter((i) => i.popular || i.isNew);

/** Editorial entry points. Each tile uses a real photo of a dish in that section. */
export const cravings = [
  { sectionId: 'sushi-rolls', photo: 9 },
  { sectionId: 'poke-bowls', photo: 47 },
  { sectionId: 'nigiri-sashimi', photo: 8 },
  { sectionId: 'noodles', photo: 68 },
  { sectionId: 'burritos', photo: 51 },
  { sectionId: 'sandwiches', photo: 82 },
].map((c) => ({ ...c, section: sectionById[c.sectionId], image: itemImage(getItem(c.photo)), photoItem: getItem(c.photo) }));

export const totalItems = sections.reduce((n, s) => n + s.items.length, 0);
