import { CalendarDate } from '@internationalized/date';
import { DateValue } from 'reka-ui';
export declare const DAY_MS = 86400000;
export declare const dayOf: (date: Date) => CalendarDate;
/** `HH:mm` of a local time. */
export declare const clockOf: (date: Date) => string;
export declare function parseClock(text: string | undefined): {
    hour: number;
    minute: number;
} | undefined;
export declare function atClock(day: DateValue, clock: string): Date;
export declare const startOfDay: (day: DateValue) => Date;
export declare const endOfDay: (day: DateValue) => Date;
export declare const resolvedLocale: (locale: string | undefined) => string;
export declare function formatter(locale: string, withTime: boolean): Intl.DateTimeFormat;
