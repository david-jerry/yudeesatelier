/**
 * Money helpers. Postgres stores naira as numeric(10,2) strings; all JS math is done in
 * integer kobo so totals never pick up floating-point error.
 */
export type Kobo = number

export const toKobo = (naira: string | number): Kobo => {
	const value = typeof naira === "number" ? naira.toFixed(2) : naira.trim()
	if (!/^-?\d+(\.\d{1,2})?$/.test(value)) throw new Error(`Invalid money value: ${naira}`)
	const [whole, fraction = ""] = value.replace("-", "").split(".")
	const kobo = Number(whole) * 100 + Number(fraction.padEnd(2, "0"))
	return value.startsWith("-") ? -kobo : kobo
}

/** Kobo → "12345.67" for numeric(10,2) columns. */
export const toNairaString = (kobo: Kobo): string => {
	const sign = kobo < 0 ? "-" : ""
	const abs = Math.abs(Math.round(kobo))
	return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`
}

const formatter = new Intl.NumberFormat("en-NG", {
	style: "currency",
	currency: "NGN",
	maximumFractionDigits: 0,
})

/** Kobo → "₦48,000" for display. */
export const formatNaira = (kobo: Kobo): string => formatter.format(Math.round(kobo) / 100)
