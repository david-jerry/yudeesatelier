/** Text sizes offered by the editor, in px. 16 is the body size and is stored as "no size". */
export const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32] as const
export const DEFAULT_FONT_SIZE = 16

/** "18px" → 18; anything unset or unreadable is the body size. */
export const parseFontSize = (value: unknown): number => {
	const size = Number.parseFloat(String(value ?? ""))
	return Number.isFinite(size) && size > 0 ? size : DEFAULT_FONT_SIZE
}

/** The next size up or down from the current one, clamped to the list. */
export const stepFontSize = (current: number, direction: 1 | -1): number => {
	if (direction === 1) return FONT_SIZES.find((size) => size > current) ?? FONT_SIZES[FONT_SIZES.length - 1]
	return [...FONT_SIZES].reverse().find((size) => size < current) ?? FONT_SIZES[0]
}
