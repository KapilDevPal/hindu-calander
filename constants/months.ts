/** A static require() of a bundled image (resolves to an asset id). */
export type CalendarImage = number;

/**
 * Single source of truth for the calendar content.
 *
 * To update the calendar (e.g. for a new year):
 *   1. Drop new images into assets/calendar/<year>/ using the same file names.
 *   2. Regenerate thumbnails in assets/calendar/<year>/thumbs/ (≈360px wide).
 *   3. Update CALENDAR_YEAR and the require() paths below.
 *
 * Metro needs static require() calls, so paths can't be built dynamically.
 */
export const CALENDAR_YEAR = 2027;

export type CalendarSide = 'front' | 'back';

export type CalendarMonth = {
  /** URL-safe unique id, used as the route param: /month/[id] */
  id: string;
  /** 1-12 */
  number: number;
  name: string;
  hindiName: string;
  /** Small image for the home grid (fast to decode, low memory). */
  thumbnail: CalendarImage;
  front: CalendarImage;
  back: CalendarImage;
};

export const MONTHS: readonly CalendarMonth[] = [
  {
    id: 'january',
    number: 1,
    name: 'January',
    hindiName: 'जनवरी',
    thumbnail: require('@/assets/calendar/2027/thumbs/january.jpg'),
    front: require('@/assets/calendar/2027/january-front.jpg'),
    back: require('@/assets/calendar/2027/january-back.jpg'),
  },
  {
    id: 'february',
    number: 2,
    name: 'February',
    hindiName: 'फरवरी',
    thumbnail: require('@/assets/calendar/2027/thumbs/february.jpg'),
    front: require('@/assets/calendar/2027/february-front.jpg'),
    back: require('@/assets/calendar/2027/february-back.jpg'),
  },
  {
    id: 'march',
    number: 3,
    name: 'March',
    hindiName: 'मार्च',
    thumbnail: require('@/assets/calendar/2027/thumbs/march.jpg'),
    front: require('@/assets/calendar/2027/march-front.jpg'),
    back: require('@/assets/calendar/2027/march-back.jpg'),
  },
  {
    id: 'april',
    number: 4,
    name: 'April',
    hindiName: 'अप्रैल',
    thumbnail: require('@/assets/calendar/2027/thumbs/april.jpg'),
    front: require('@/assets/calendar/2027/april-front.jpg'),
    back: require('@/assets/calendar/2027/april-back.jpg'),
  },
  {
    id: 'may',
    number: 5,
    name: 'May',
    hindiName: 'मई',
    thumbnail: require('@/assets/calendar/2027/thumbs/may.jpg'),
    front: require('@/assets/calendar/2027/may-front.jpg'),
    back: require('@/assets/calendar/2027/may-back.jpg'),
  },
  {
    id: 'june',
    number: 6,
    name: 'June',
    hindiName: 'जून',
    thumbnail: require('@/assets/calendar/2027/thumbs/june.jpg'),
    front: require('@/assets/calendar/2027/june-front.jpg'),
    back: require('@/assets/calendar/2027/june-back.jpg'),
  },
  {
    id: 'july',
    number: 7,
    name: 'July',
    hindiName: 'जुलाई',
    thumbnail: require('@/assets/calendar/2027/thumbs/july.jpg'),
    front: require('@/assets/calendar/2027/july-front.jpg'),
    back: require('@/assets/calendar/2027/july-back.jpg'),
  },
  {
    id: 'august',
    number: 8,
    name: 'August',
    hindiName: 'अगस्त',
    thumbnail: require('@/assets/calendar/2027/thumbs/august.jpg'),
    front: require('@/assets/calendar/2027/august-front.jpg'),
    back: require('@/assets/calendar/2027/august-back.jpg'),
  },
  {
    id: 'september',
    number: 9,
    name: 'September',
    hindiName: 'सितंबर',
    thumbnail: require('@/assets/calendar/2027/thumbs/september.jpg'),
    front: require('@/assets/calendar/2027/september-front.jpg'),
    back: require('@/assets/calendar/2027/september-back.jpg'),
  },
  {
    id: 'october',
    number: 10,
    name: 'October',
    hindiName: 'अक्टूबर',
    thumbnail: require('@/assets/calendar/2027/thumbs/october.jpg'),
    front: require('@/assets/calendar/2027/october-front.jpg'),
    back: require('@/assets/calendar/2027/october-back.jpg'),
  },
  {
    id: 'november',
    number: 11,
    name: 'November',
    hindiName: 'नवंबर',
    thumbnail: require('@/assets/calendar/2027/thumbs/november.jpg'),
    front: require('@/assets/calendar/2027/november-front.jpg'),
    back: require('@/assets/calendar/2027/november-back.jpg'),
  },
  {
    id: 'december',
    number: 12,
    name: 'December',
    hindiName: 'दिसंबर',
    thumbnail: require('@/assets/calendar/2027/thumbs/december.jpg'),
    front: require('@/assets/calendar/2027/december-front.jpg'),
    back: require('@/assets/calendar/2027/december-back.jpg'),
  },
];

export function getMonthIndex(id: string | undefined): number {
  return MONTHS.findIndex((m) => m.id === id);
}
