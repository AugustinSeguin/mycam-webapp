/** Formats de dates en français, centralisés pour rester cohérents d'un écran à l'autre. */

const LOCALE = "fr-FR";

const timeFormat = new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit" });
const dayFormat = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" });
const shortDayFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" });

const startOfDay = (date: Date): number => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** Nombre de jours calendaires entre `date` et `now` (0 = aujourd'hui, 1 = hier). */
const daysAgo = (date: Date, now: Date): number => Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export const formatTime = (date: Date): string => timeFormat.format(date);

/** « Aujourd'hui », « Hier » ou « Lundi 30 novembre ». */
export const dayLabel = (date: Date, now = new Date()): string => {
  const days = daysAgo(date, now);
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return "Hier";
  return capitalize(dayFormat.format(date));
};

/** État d'une caméra hors ligne, à partir de sa dernière connexion. */
export const offlineSinceLabel = (lastSeenAt: string | null, now = new Date()): string => {
  if (!lastSeenAt) return "Pas encore connectée";
  const date = new Date(lastSeenAt);
  const days = daysAgo(date, now);
  if (days === 0) return `Hors ligne depuis ${formatTime(date)}`;
  if (days === 1) return `Hors ligne depuis hier, ${formatTime(date)}`;
  return `Hors ligne depuis le ${shortDayFormat.format(date)}`;
};

export interface DayGroup<T> {
  label: string;
  items: T[];
}

/** Regroupe des éléments déjà triés du plus récent au plus ancien par jour calendaire. */
export const groupByDay = <T>(items: readonly T[], dateOf: (item: T) => Date, now = new Date()): DayGroup<T>[] => {
  const groups: DayGroup<T>[] = [];
  for (const item of items) {
    const label = dayLabel(dateOf(item), now);
    const current = groups.at(-1);
    if (current?.label === label) current.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
};
