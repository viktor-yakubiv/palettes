import Color from 'colorjs.io'

/**
 * Received by converting rgb(100% 0 0) to OKLCH
 */
const HUE_0 = 29.234

const { cos, sin, asin } = Math
const { PI } = Math

const range = (start, stop, step = 1) =>
	Array.from(Array((stop - start) / step + 1), (_, i) => start + i * step)

const DEFAULT_VALUES = range(1, 9, 1).map(n => n / 10)

/**
 * @typedef {Object} Paramaeters
 * @property {number} [lightnessScaleFactor = 2]
 *   The scale factor for the lightness function.
 *   It is essentially an inverse power to the exponential function.
 * @property {number} [chromaScaleFactor = 1]
 *   The scale factor for the chroma function.
 *   It is the cosine argument exponent
 *   that controls how wide the function appears in the middle of the range.
 * @property {number} [maxHueShift = 10]
 *   The Maximum hue shift amount in degrees.
 */

/**
 * @type {Parameters}
 */
const DEFAULT_PARAMETERS = {
	lightnessScaleFactor: 2,
	chromaScaleFactor: 1,
	maxHueShift: 30,
}

const round = (n, precision = 0.05) => Math.round(n / precision) * precision

const rad = deg =>  deg / 180 * Math.PI

const lightness = (x, scaleFactor = 2) => x ** (1 / scaleFactor)
const inverseLightness = (l, scaleFactor = 2) => l ** scaleFactor

const chroma = (x, scaleFactor = 1, maxChroma = 0.4) =>
	maxChroma * cos(((x - 0.5) * 2) ** scaleFactor * PI / 2)

const hue = (l, baseHue, maxShift = DEFAULT_PARAMETERS.maxHueShift) =>
	baseHue - (asin(l) / (PI - rad(HUE_0))) * maxShift

const inverseHue = (l, h, maxShift = DEFAULT_PARAMETERS.maxHueShift) =>
	h + (asin(l) / (PI - rad(HUE_0))) * maxShift


/**
 * @param {Color} color
 *   The base color to generate from.
 * @param {Parameters} [params=DEFAULT_PARAMETERS]
 *   Parameters to tune the color component generation functions.
 */
export function tones(color, params = DEFAULT_PARAMETERS) {
	const base = color
	const {
		lightnessScaleFactor,
		chromaScaleFactor,
		maxHueShift,
	} = params

	const baseLightness = base.oklch.l / (base.oklch.l > 1 ? 100 : 1)
	const baseValue = inverseLightness(baseLightness, lightnessScaleFactor)

	const baseChroma = base.oklch.c
	const maxChroma = baseChroma / chroma(baseValue, chromaScaleFactor, 1)

	const baseHue = inverseHue(baseLightness, base.oklch.h, maxHueShift)

	const l = x => lightness(x, lightnessScaleFactor)
	const c = x => chroma(x, chromaScaleFactor, maxChroma)
	const h = x => hue(lightness(x, lightnessScaleFactor), baseHue, maxHueShift)
	return x => new Color('oklch', [l(x), c(x), h(x)])
}

/**
 * @param {Color} color
 *   the base color to generate tones from
 * @param {number[]} [values=DEFAULT_VALUES]
 *   the list of values to generate tones for
 * @param {Parameters} [paramseters=DEFAULT_PARAMETERS]
 *
 * @overload
 */
export function generate(
	color,
	values = [...DEFAULT_VALUES],
	params = { ...DEFAULT_PARAMETERS }
) {
	if (!Array.isArray(values)) {
		params = Object.assign({}, DEFAULT_PARAMETERS, values)
		values = [...DEFAULT_VALUES]
	} else {
		params = Object.assign(params, DEFAULT_PARAMETERS, params)
	}

	const tone = tones(color, params)
	return values.map(x => tone(x))
}
