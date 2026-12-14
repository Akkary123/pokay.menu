import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { Arc, Img, PhotoPlaceholder, Price } from './primitives';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../state/CartProvider';
import { useMenuUI } from '../state/MenuUI';
import { sectionById } from '../lib/menu';
import { buildLine, groupSatisfied } from '../lib/order';
import { useDialog, useScrollLock } from '../lib/hooks';

export function QuantityStepper({ value, onChange, min = 1, size = 'md' }) {
  const { t } = useI18n();
  const box = size === 'sm' ? 'size-8' : 'size-11';
  return (
    <div className="flex items-center border border-navy/15" role="group" aria-label={t('item.quantity')}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={t('item.decrease')}
        className={`${box} flex items-center justify-center text-navy transition-colors hover:bg-navy/5 disabled:text-navy/25`}
      >
        <Minus className="size-3.5" strokeWidth={2} />
      </button>
      <span className={`min-w-7 text-center text-[14px] font-semibold tabular-nums text-navy ${size === 'sm' ? 'text-[13px]' : ''}`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(99, value + 1))}
        aria-label={t('item.increase')}
        className={`${box} flex items-center justify-center text-navy transition-colors hover:bg-navy/5`}
      >
        <Plus className="size-3.5" strokeWidth={2} />
      </button>
    </div>
  );
}

function ChoiceGroup({ group, selected, onToggle, flash, footnote }) {
  const { t, price } = useI18n();
  const single = group.max === 1;
  const unlimited = group.max > 1 && group.max >= group.choices.length;
  const full = selected.length >= group.max;
  const ok = groupSatisfied(group, selected);
  return (
    <fieldset id={`group-${group.id}`} className={`scroll-mt-24 border-t border-line pt-6 transition-colors duration-700 ${flash ? 'bg-orange/10' : ''}`}>
      <legend className="sr-only">{group.title}</legend>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-navy">{group.title}</h3>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {single ? t('item.chooseOne') : unlimited ? t('item.any') : t('item.upTo', { n: group.max })}
            {footnote && <> · {footnote}</>}
          </p>
        </div>
        <span
          className={`eyebrow shrink-0 px-2 py-1 text-[10px] transition-colors ${
            group.min > 0 ? (ok ? 'bg-navy/5 text-navy' : 'bg-orange/15 text-orange-ink') : 'text-muted'
          }`}
        >
          {group.min > 0 ? (ok ? <Check className="inline size-3" strokeWidth={3} /> : t('item.required')) : group.max > 1 && !unlimited ? t('item.selected', { n: selected.length, max: group.max }) : t('item.optional')}
        </span>
      </div>
      <div className={group.choices.length > 4 ? 'grid gap-x-5 sm:grid-cols-2' : ''}>
        {group.choices.map((c) => {
          const on = selected.includes(c.id);
          const disabled = !on && full && !single;
          return (
            <label
              key={c.id}
              className={`relative flex cursor-pointer items-center gap-3 border-b border-line py-3 text-[14px] transition-opacity ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}
            >
              <input
                type={single && group.min > 0 ? 'radio' : 'checkbox'}
                name={`opt-${group.id}`}
                checked={on}
                disabled={disabled}
                onChange={() => onToggle(c.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={`flex size-[18px] shrink-0 items-center justify-center border transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-orange peer-focus-visible:ring-offset-2 ${
                  single ? 'rounded-full' : ''
                } ${on ? 'border-navy bg-navy' : 'border-navy/30'}`}
              >
                {on && (single ? <span className="size-1.5 rounded-full bg-white" /> : <Check className="size-3 text-white" strokeWidth={3} />)}
              </span>
              <span className={`flex-1 ${on ? 'font-semibold text-navy' : 'text-text'}`}>{c.label || c.name}</span>
              {c.price ? <Price className="text-[13px] text-muted">+{price(c.price)}</Price> : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Live recap of a build-your-own bowl, filling in as the guest chooses. */
function BowlSummary({ groups, selections }) {
  const { t } = useI18n();
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-navy p-10 text-white">
      <Arc className="absolute -end-10 -bottom-8 w-72 text-orange rtl:-scale-x-100" />
      <p className="eyebrow text-orange">{t('builder.yourBowl')}</p>
      <ol className="relative mt-8 space-y-4">
        {groups.map((g, i) => {
          const picked = (selections[g.id] || []).map((id) => g.choices.find((c) => c.id === id)?.name);
          return (
            <li key={g.id} className="flex gap-4 border-b border-white/10 pb-4">
              <span className="font-display w-6 text-xl leading-none text-orange tabular-nums">{i + 1}</span>
              <div className="min-w-0">
                <p className="eyebrow text-white/50">{g.title}</p>
                <p className={`mt-1.5 text-[14px] leading-snug ${picked.length ? 'text-white' : 'text-white/30'}`}>
                  {picked.length ? picked.join(', ') : '—'}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function initialState(item, section, editLine) {
  const selections = {};
  for (const g of item.options || []) {
    selections[g.id] = editLine
      ? g.choices.filter((c) => editLine.choices.some((x) => x.group === g.title && x.name === c.name)).map((c) => c.id)
      : [];
  }
  const addOnIds = editLine ? editLine.addOns.map((a) => a.id) : [];
  return { selections, addOnIds, qty: editLine?.qty || 1, note: editLine?.note || '' };
}

function SheetBody({ item, editLine, onClose }) {
  const { t, tm, price } = useI18n();
  const { add, replace } = useCart();
  const section = sectionById[item.sectionId];
  const name = tm(item);
  const desc = tm(item, 'description');
  const serving = item.serving || section.serving;
  const groups = item.options || [];
  const addOnGroups = section.addOns || [];

  const init = useMemo(() => initialState(item, section, editLine), [item, section, editLine]);
  const [selections, setSelections] = useState(init.selections);
  const [addOnIds, setAddOnIds] = useState(init.addOnIds);
  const [qty, setQty] = useState(init.qty);
  const [note, setNote] = useState(init.note);
  const [flash, setFlash] = useState(null);
  const scrollRef = useRef(null);

  const toggle = (group, cid) =>
    setSelections((s) => {
      const cur = s[group.id] || [];
      if (group.max === 1) return { ...s, [group.id]: cur.includes(cid) && group.min === 0 ? [] : [cid] };
      return { ...s, [group.id]: cur.includes(cid) ? cur.filter((x) => x !== cid) : cur.length < group.max ? [...cur, cid] : cur };
    });

  const addOnList = addOnGroups.flatMap((g) => g.items);
  const chosenAddOns = addOnList.filter((a) => addOnIds.includes(a.id));
  const line = buildLine({ item, name, groups, selections, addOns: chosenAddOns, qty, note, tm });
  const missing = groups.find((g) => !groupSatisfied(g, selections[g.id]));

  const submit = () => {
    if (missing) {
      document.getElementById(`group-${missing.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setFlash(missing.id);
      setTimeout(() => setFlash(null), 900);
      return;
    }
    if (editLine) replace(editLine.key, line);
    else add(line);
    onClose();
  };

  const img = item.image;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain md:grid md:h-full md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:overflow-hidden">
      {/* Visual */}
      <div className={`relative shrink-0 md:h-full ${item.builder ? 'max-md:hidden' : ''}`}>
        {item.builder ? (
          <BowlSummary groups={groups} selections={selections} />
        ) : img ? (
          <Img
            image={img}
            alt={name}
            sizes="(min-width:768px) 480px, 100vw"
            priority
            className="aspect-[5/4] w-full md:aspect-auto md:h-full md:max-h-none"
            imgClassName={img.lowRes ? '' : 'scale-[1.02]'}
          />
        ) : (
          <PhotoPlaceholder
            name={name}
            label={t('item.photoSoon')}
            large
            className="aspect-[3/1] w-full md:aspect-auto md:h-full md:max-h-none"
          />
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col bg-paper md:h-full md:min-h-0">
        <div ref={scrollRef} className="flex-1 px-6 md:min-h-0 md:overflow-y-auto md:overscroll-contain pt-7 pb-8 sm:px-9 md:pt-12">
          <p className="eyebrow text-orange-ink">
            {tm(section, 'title', 'sections')}
            {serving && <span className="text-muted"> · {serving}</span>}
          </p>
          <h2 id="sheet-title" className="font-display mt-3 pe-8 text-[2.5rem] leading-[0.95] tracking-[-0.01em] text-navy sm:text-[3rem]">
            {name}
          </h2>
          <Price className="mt-4 block text-[17px] font-semibold text-navy">{groups.some((g) => g.choices.some((c) => c.price)) ? t('builder.from', { price: price(item.price) }) : price(item.price)}</Price>
          {desc && !item.builder && <p className="mt-5 max-w-[46ch] text-[14.5px] leading-relaxed text-muted">{desc}</p>}

          {(groups.length > 0 || addOnGroups.length > 0) && (
            <div className="mt-8 space-y-7">
              {groups.map((g) => (
                <ChoiceGroup
                  key={g.id}
                  group={g}
                  selected={selections[g.id] || []}
                  onToggle={(cid) => toggle(g, cid)}
                  flash={flash === g.id}
                  footnote={g.source === 'description' ? t('item.fromDescription') : null}
                />
              ))}
              {addOnGroups.map((g) => (
                <ChoiceGroup
                  key={g.id}
                  group={{ id: g.id, title: g.title, min: 0, max: g.max, choices: g.items.map((a) => ({ id: a.id, name: tm(a), label: a.label === a.name ? tm(a) : a.label, price: a.price })) }}
                  selected={addOnIds.filter((id) => g.items.some((a) => a.id === id))}
                  onToggle={(id) => setAddOnIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : g.max === 1 ? [...s.filter((x) => !g.items.some((a) => a.id === x)), id] : [...s, id]))}
                  footnote={t('item.addOnsNote')}
                />
              ))}
            </div>
          )}

          <div className="mt-8 border-t border-line pt-6">
            <label htmlFor="sheet-note" className="text-[15px] font-semibold text-navy">{t('item.instructions')}</label>
            <textarea
              id="sheet-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={200}
              rows={2}
              placeholder={t('item.instructionsPlaceholder')}
              className="mt-3 block w-full resize-none border border-navy/15 bg-white px-4 py-3 text-[14px] text-text placeholder:text-muted/70 focus:border-navy focus:outline-none"
            />
          </div>
        </div>

        {/* Action bar */}
        <div className="sticky bottom-0 z-10 flex shrink-0 items-center gap-3 border-t border-line bg-paper px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-9">
          <QuantityStepper value={qty} onChange={setQty} />
          <button
            onClick={submit}
            className={`flex h-11 flex-1 items-center justify-between gap-3 px-5 text-[14px] font-semibold transition-colors ${
              missing ? 'bg-navy/85 text-white/90' : 'bg-navy text-white hover:bg-ink'
            }`}
          >
            <span className="truncate">{missing ? t('item.pick', { group: missing.title.replace(' (120g)', '') }) : editLine ? t('item.update') : t('item.addToOrder')}</span>
            <Price>{price(line.unitPrice * qty)}</Price>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductSheet() {
  const { sheet, closeItem } = useMenuUI();
  const { t } = useI18n();
  const [render, setRender] = useState(sheet);
  const [closing, setClosing] = useState(false);

  // Keep the last item mounted during the exit animation
  useEffect(() => {
    if (sheet) { setRender(sheet); setClosing(false); }
    else if (render) {
      setClosing(true);
      const id = setTimeout(() => { setRender(null); setClosing(false); }, 280);
      return () => clearTimeout(id);
    }
  }, [sheet]); // eslint-disable-line react-hooks/exhaustive-deps

  useScrollLock(Boolean(sheet));
  const dialogRef = useDialog(Boolean(sheet), closeItem);

  const shown = sheet || render;
  if (!shown) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6" role="presentation">
      <div
        className={`absolute inset-0 bg-ink/55 backdrop-blur-[2px] transition-opacity duration-300 ${closing ? 'opacity-0' : 'animate-fade'}`}
        onClick={closeItem}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        className={`relative flex max-h-[94svh] w-full flex-col overflow-clip bg-paper shadow-[0_-20px_60px_-20px_rgb(16_44_61/0.4)] md:h-[min(760px,90svh)] md:w-[min(1040px,100%)] md:shadow-[0_40px_120px_-30px_rgb(16_44_61/0.55)] ${
          closing ? 'translate-y-full opacity-0 transition-all duration-300 md:translate-y-4' : 'animate-sheet-up md:animate-rise'
        }`}
      >
        <span aria-hidden="true" className="absolute start-1/2 top-2 z-10 h-1 w-10 -translate-x-1/2 rounded-full bg-white/70 mix-blend-difference md:hidden" />
        <button
          onClick={closeItem}
          aria-label={t('item.close')}
          data-autofocus
          className="absolute end-4 top-4 z-20 flex size-10 items-center justify-center bg-paper/90 text-navy backdrop-blur transition-colors hover:bg-white"
        >
          <X className="size-[18px]" strokeWidth={1.75} />
        </button>
        <SheetBody key={`${shown.item.id}-${shown.editLine?.key || ''}`} item={shown.item} editLine={shown.editLine} onClose={closeItem} />
      </div>
    </div>
  );
}
