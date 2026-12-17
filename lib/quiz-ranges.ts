import { IDIOM_QUIZ_RANGES, RANGES } from '@/lib/vocab';

export const setupRanges = [...RANGES.filter(r => r.id === 'all'),
  ...RANGES.filter(r => r.id !== 'all' && r.id !== 'book-b')];
const ids = setupRanges.flatMap(r => r.kind === 'idioms' ? IDIOM_QUIZ_RANGES.map(unit => unit.id) : [r.id]);
const isUnit = (id: string) => id.startsWith('idioms-');

// Keep old single-range links. A mixed session has one stable key regardless of tap order.
export function rangeParts(value: string): string[] {
  if (!value.startsWith('mix:')) return ids.includes(value) ? [value] : [];
  const parts = value.slice(4).split(',');
  if (parts.length < 2 || parts.length > ids.length || parts.includes('all') ||
      new Set(parts).size !== parts.length || !parts.every(id => ids.includes(id)) ||
      (parts.includes('idioms-all') && parts.filter(isUnit).length > 1)) return [];
  return parts;
}

export function toggleRange(value: string, id: string) {
  if (id === 'all') return 'all';
  const next = new Set(rangeParts(value).filter(v => v !== 'all'));
  const units = [...next].filter(isUnit);
  if (id === 'idioms' || id === 'idioms-all') {
    units.forEach(unit => next.delete(unit));
    if (!units.length || id === 'idioms-all') next.add('idioms-all');
  } else {
    if (isUnit(id)) next.delete('idioms-all');
    if (!next.delete(id)) next.add(id);
    if (isUnit(id) && ![...next].some(isUnit)) next.add('idioms-all');
  }
  const ordered = ids.filter(v => next.has(v));
  return ordered.length > 1 ? 'mix:' + ordered.join(',') : ordered[0] ?? 'all';
}

export function rangeOptions(value: string) {
  const parts = rangeParts(value);
  return {
    parts,
    idioms: parts.some(isUnit),
    extraCards: parts.includes('idioms-extra'),
    appendix: parts.some(id => id.startsWith('final-')),
  };
}
