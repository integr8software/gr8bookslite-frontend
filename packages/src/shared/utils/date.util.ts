type FormatDateTimeOptions = {
	dateStyle?: Intl.DateTimeFormatOptions["dateStyle"];
	timeZone?: string;
	emptyValue?: string;
	invalidValue?: string;
	locale?: string;
};

/** Today as YYYY-MM-DD in Manila time (UTC would give yesterday before 08:00). */
export function todayDateValue() {
	return readManilaParts(new Date()).date;
}

export function parseIsoDate(value: string) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
		return null;
	}

	const [year, month, day] = value.split("-").map(Number);
	const date = new Date(year, month - 1, day);

	if (
		date.getFullYear() !== year ||
		date.getMonth() !== month - 1 ||
		date.getDate() !== day
	) {
		return null;
	}

	return date;
}

const MONTH_NAMES_MAP: Record<string, number> = {
	jan: 1,
	january: 1,
	feb: 2,
	february: 2,
	mar: 3,
	march: 3,
	apr: 4,
	april: 4,
	may: 5,
	jun: 6,
	june: 6,
	jul: 7,
	july: 7,
	aug: 8,
	august: 8,
	sep: 9,
	sept: 9,
	september: 9,
	oct: 10,
	october: 10,
	nov: 11,
	november: 11,
	dec: 12,
	december: 12,
};

export function parseFlexibleDate(value: string | null | undefined): Date | null {
	if (!value || typeof value !== "string") {
		return null;
	}

	const trimmed = value.trim();
	if (!trimmed) {
		return null;
	}

	// 1. Try ISO date format YYYY-MM-DD directly or at start of string (e.g., "2026-09-17" or "2026-09-17 10:30:00" or "2026/09/17")
	const isoMatch = trimmed.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
	if (isoMatch) {
		const year = Number(isoMatch[1]);
		const month = Number(isoMatch[2]);
		const day = Number(isoMatch[3]);
		const date = new Date(year, month - 1, day);
		if (
			date.getFullYear() === year &&
			date.getMonth() === month - 1 &&
			date.getDate() === day
		) {
			return date;
		}
	}

	// 2. Try numeric date with delimiters: MM/DD/YYYY or DD/MM/YYYY or MM-DD-YYYY or DD-MM-YYYY (also handles timestamps or day names like "09/17/2026 (Thu) 10:39:15 AM")
	const numericMatch = trimmed.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
	if (numericMatch) {
		const part1 = Number(numericMatch[1]);
		const part2 = Number(numericMatch[2]);
		let year = Number(numericMatch[3]);
		if (year < 100) {
			year += year >= 70 ? 1900 : 2000;
		}

		let month = part1;
		let day = part2;
		if (part1 > 12 && part2 <= 12) {
			day = part1;
			month = part2;
		}

		const date = new Date(year, month - 1, day);
		if (
			date.getFullYear() === year &&
			date.getMonth() === month - 1 &&
			date.getDate() === day
		) {
			return date;
		}
	}

	// 3. Named month formats, e.g. "Sep 17, 2026", "September 17, 2026"
	const monthNameMatch1 = trimmed.match(/([a-zA-Z]+)[.\s-]+(\d{1,2})(?:st|nd|rd|th)?[,\s-]+(\d{2,4})/);
	if (monthNameMatch1) {
		const monthKey = monthNameMatch1[1].toLowerCase();
		const month = MONTH_NAMES_MAP[monthKey];
		const day = Number(monthNameMatch1[2]);
		let year = Number(monthNameMatch1[3]);
		if (year < 100) {
			year += year >= 70 ? 1900 : 2000;
		}
		if (month && day >= 1 && day <= 31) {
			const date = new Date(year, month - 1, day);
			if (
				date.getFullYear() === year &&
				date.getMonth() === month - 1 &&
				date.getDate() === day
			) {
				return date;
			}
		}
	}

	// 4. "17-Sep-2026" or "17 September 2026"
	const monthNameMatch2 = trimmed.match(/(\d{1,2})(?:st|nd|rd|th)?[.\s-]+([a-zA-Z]+)[,\s-]+(\d{2,4})/);
	if (monthNameMatch2) {
		const day = Number(monthNameMatch2[1]);
		const monthKey = monthNameMatch2[2].toLowerCase();
		const month = MONTH_NAMES_MAP[monthKey];
		let year = Number(monthNameMatch2[3]);
		if (year < 100) {
			year += year >= 70 ? 1900 : 2000;
		}
		if (month && day >= 1 && day <= 31) {
			const date = new Date(year, month - 1, day);
			if (
				date.getFullYear() === year &&
				date.getMonth() === month - 1 &&
				date.getDate() === day
			) {
				return date;
			}
		}
	}

	// 5. Fallback to native Date parsing
	const nativeParsed = new Date(trimmed);
	if (!Number.isNaN(nativeParsed.getTime())) {
		return startOfDay(nativeParsed);
	}

	return null;
}

export function normalizeDateToIso(value: string | null | undefined): string | null {
	if (!value) {
		return null;
	}
	const date = parseFlexibleDate(value);
	if (!date || Number.isNaN(date.getTime())) {
		return null;
	}
	return toIsoDate(date);
}

export function coerceDate(value: Date | string | undefined) {
	if (!value) {
		return null;
	}

	if (value instanceof Date) {
		return startOfDay(value);
	}

	return parseIsoDate(value) ?? parseFlexibleDate(value);
}

export function toIsoDate(date: Date) {
	const year = date.getFullYear();
	const month = `${date.getMonth() + 1}`.padStart(2, "0");
	const day = `${date.getDate()}`.padStart(2, "0");

	return `${year}-${month}-${day}`;
}

export function startOfDay(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function startOfWeek(date: Date) {
	const day = startOfDay(date);

	return addDays(day, -day.getDay());
}

export function endOfWeek(date: Date) {
	return addDays(startOfWeek(date), 6);
}

export function startOfMonth(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date) {
	return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function startOfYear(date: Date) {
	return new Date(date.getFullYear(), 0, 1);
}

export function endOfYear(date: Date) {
	return new Date(date.getFullYear(), 11, 31);
}

export function addDays(date: Date, days: number) {
	const nextDate = startOfDay(date);
	nextDate.setDate(nextDate.getDate() + days);

	return nextDate;
}

export function addMonths(date: Date, months: number) {
	return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

export function formatDate(
	value?: Date | string,
	{
		emptyValue = "",
		invalidValue,
		locale = "en-PH",
		dateStyle = "medium",
		timeZone,
	}: FormatDateTimeOptions = {},
) {
	if (!value) {
		return emptyValue;
	}

	const date = value instanceof Date ? value : parseFlexibleDate(value) ?? new Date(value);
	if (Number.isNaN(date.getTime())) {
		return invalidValue ?? (typeof value === "string" ? value : emptyValue);
	}

	return new Intl.DateTimeFormat(locale, {
		dateStyle,
		timeZone,
	}).format(date);
}

export function formatBusinessDate(value: string) {
	const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (isoDate) return `${isoDate[2]}/${isoDate[3]}/${isoDate[1]}`;

	const date = new Date(value);
	return Number.isNaN(date.getTime())
		? value
		: new Intl.DateTimeFormat("en-US", {
				month: "2-digit",
				day: "2-digit",
				year: "numeric",
			}).format(date);
}

export function formatTransactionDisplayDate(value?: Date | string | null) {
	if (!value) {
		return "";
	}

	const date = value instanceof Date ? value : parseFlexibleDate(value) ?? new Date(value);
	if (Number.isNaN(date.getTime())) {
		return typeof value === "string" ? value : "";
	}

	return new Intl.DateTimeFormat("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	}).format(date);
}

const IsoDateTimePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

export function formatDateTime(
	value?: Date | string,
	{
		emptyValue = "",
		invalidValue,
		locale = "en-PH",
		dateStyle = "medium",
		timeZone,
	}: FormatDateTimeOptions = {},
) {
	if (!value) {
		return emptyValue;
	}

	// An ISO timestamp ("2026-12-01T13:17:53Z") parses natively; parseFlexibleDate keeps only its date (midnight).
	const date = value instanceof Date ? value : IsoDateTimePattern.test(value) ? new Date(value) : parseFlexibleDate(value) ?? new Date(value);
	if (Number.isNaN(date.getTime())) {
		return invalidValue ?? (typeof value === "string" ? value : emptyValue);
	}

	return new Intl.DateTimeFormat(locale, {
		dateStyle,
		timeZone,
		timeStyle: "short",
	}).format(date);
}

const ManilaTimeZone = "Asia/Manila";
const DateOnlyValuePattern = /^\d{4}-\d{2}-\d{2}$/;

function readManilaParts(date: Date) {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: ManilaTimeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).formatToParts(date);
	const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
	return { date: `${part("year")}-${part("month")}-${part("day")}`, time: `${part("hour")}:${part("minute")}` };
}

/** Instant from an ISO date-time; a date-only value (YYYY-MM-DD) means 00:00 Manila time on that day. */
export function parseManilaDateTime(value?: string | null): Date | null {
	if (!value) return null;
	const date = DateOnlyValuePattern.test(value) ? new Date(`${value}T00:00:00+08:00`) : new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

/** ISO date-time for 00:00 Manila time on a date-only value (YYYY-MM-DD). */
export function toManilaStartOfDayIso(dateValue: string) {
	return parseManilaDateTime(dateValue)?.toISOString() ?? "";
}

/** Manila calendar date (YYYY-MM-DD) of an ISO date-time or date-only value. */
export function toManilaDateValue(value?: string | null) {
	const date = parseManilaDateTime(value);
	return date ? readManilaParts(date).date : "";
}

/** Value for a datetime-local input (YYYY-MM-DDTHH:mm) in Manila time. */
export function toManilaDateTimeInputValue(value?: string | null) {
	const date = parseManilaDateTime(value);
	if (!date) return "";
	const parts = readManilaParts(date);
	return `${parts.date}T${parts.time}`;
}

/** ISO date-time from a datetime-local input value read as Manila time. */
export function fromManilaDateTimeInputValue(value: string) {
	if (!value) return "";
	const date = new Date(`${value}+08:00`);
	return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

/**
 * Manila date and time: 24-hour by default ("25 Nov 2026, 17:00"),
 * or 12-hour with AM/PM when `hour12` is set ("25 Nov 2026, 05:00 PM").
 */
export function formatTransactionDisplayDateTime(value?: string | null, { hour12 = false }: { hour12?: boolean } = {}) {
	const date = parseManilaDateTime(value);
	if (!date) return value ?? "";
	const formatted = new Intl.DateTimeFormat("en-GB", {
		timeZone: ManilaTimeZone,
		day: "2-digit",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: hour12 ? "h12" : "h23",
	}).format(date);
	// en-GB writes the day period in lowercase ("pm"); show it as AM/PM.
	return hour12 ? formatted.replace(/ (am|pm)$/i, (period) => period.toUpperCase()) : formatted;
}
