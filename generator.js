import Color from 'colorjs.io'

const { abs, cos, exp, sin, acos } = Math
const { PI } = Math

const range = (start, stop, step = 1) =>
	Array.from(Array((stop - start) / step + 1), (_, i) => start + i * step)

const DEFAULT_VALUES = range(1, 9, 1).map(n => n / 10)

const DEFAULT_OPTIONS = {
	minValue: DEFAULT_VALUES.at(0),
	maxValue: DEFAULT_VALUES.at(-1),

	minLightness: 26.0,
	maxLightness: 98.0,

	maxHueShift: 10,

	minChroma: 0.05,
	maxChroma: null,
	mediumChroma: null,
	chromaVarianceFactor: 0.075,
}

const round = (n, precision = 0.05) => Math.round(n / precision) * precision

const rad = deg =>  deg / 180 * Math.PI

const bell = (x, scaleFactor = 1) => exp(-1 * x ** 2 / scaleFactor)

const hue = (l, baseHue, maxHueShift = DEFAULT_OPTIONS.maxHueShift) =>
	baseHue + l * maxHueShift * sin(rad(baseHue - 180))


const chroma = (value, parameters = DEFAULT_OPTIONS) => {
	const { baseValue, baseChroma } = parameters
	const maxChroma = parameters.maxChroma ?? baseChroma

	if (maxChroma === 0) return 0

	const { minChroma, chromaVarianceFactor } = parameters
	const mediumChroma = parameters.mediumChroma ?? (maxChroma + minChroma) / 2

	const { maxValue, minValue } = parameters
	const valueRange = value <= baseValue
		? abs(minValue - baseValue)
		: abs(maxValue - baseValue)
	const { baseHue } = parameters
	const endChroma = value <= baseValue
		? cos(rad(baseHue)) * chromaVarianceFactor + mediumChroma
		: sin(rad(0)) * chromaVarianceFactor + minChroma


	const scaleFactor = -1 * (valueRange ** 2) / Math.log(endChroma / maxChroma)
	return bell(value - baseValue, scaleFactor) * maxChroma
}

const lightness = (x, scaleFactor = 2) => x ** (1 / scaleFactor)
const inverseLightness = (l, scaleFactor = 2) => l ** scaleFactor

const chroma1 = (x, scaleFactor = 1, maxChroma = 0.4) =>
	maxChroma * cos(((x - 0.5) * 2) ** scaleFactor * PI / 2)

export function tones(color, params = DEFAULT_OPTIONS) {
	const base = color
	const {
		lightnessScaleFactor,
		chromaScaleFactor,
	} = params

	const baseLightness = base.oklch.l / (base.oklch.l > 1 ? 100 : 1)
	const baseValue = inverseLightness(baseLightness, lightnessScaleFactor)
	const baseChroma = base.oklch.c
	const maxChroma = baseChroma / chroma1(baseValue, chromaScaleFactor, 1)
	console.log(baseChroma, maxChroma)

	const l = x => lightness(x, lightnessScaleFactor)
	const c = x => chroma1(x, chromaScaleFactor, maxChroma)
	const h = x => base.oklch.h
	return x => new Color('oklch', [l(x), c(x), h(x)])
}

const generate = (
	base,
	values = [...DEFAULT_VALUES],
	options = { ...DEFAULT_OPTIONS }
) => {
	if (!Array.isArray(values)) {
		options = Object.assign({}, DEFAULT_OPTIONS, values)
		values = options.values ?? [...DEFAULT_VALUES]
	} else {
		options = Object.assign(options, DEFAULT_OPTIONS, options)
	}
	options.minValue = values.at(0)
	options.maxValue = values.at(-1)

	const [, baseChroma, baseHue] = base.oklch
	const baseLightness = base.oklch.l / (base.oklch.l > 1 ? 100 : 1)
	Object.assign(options, { baseLightness, baseChroma, baseHue })

	const { minLightness, maxLightness } = options
	const { minValue, maxValue } = options

	const baseDiffs = values
		.map(value => minLightness + (maxLightness - minLightness)/(maxValue - minValue)*(value - minValue))
		.map(lightness => 100 * baseLightness - lightness)
		.map((diff, i) => [diff, i])
		.sort((a, b) => abs(a[0]) - abs(b[0]))
	const baseIndex = options.baseIndex ?? baseDiffs.at(0).at(1)
	const baseValue = values[baseIndex]
	Object.assign(options, { baseIndex, baseValue })

	const result = new Array(values.length)
	result[baseIndex] = base

	const lightnessStep = (maxLightness - minLightness) / (maxValue - minValue) / (values.length + 1)

	for (let i = 0; i < result.length; i++) {
		if (i === baseIndex) continue

		const value = values[i]
		const l = (baseLightness + (i - baseIndex) * lightnessStep / 100)
		const c = chroma(value, options)
		const h = hue(l, baseHue)
		const color = new Color('oklch', [
			round(l, 0.05 / 100),
			round(c, 0.005),
			round(h, 0.005),
		])
		result[i] = color
	}

	return result
}

export default generate

if (process.argv?.[1] === new URL(import.meta.url).pathname) {
	const primary = new Color('#00549C')
	// console.log(generate(primary).map(color => color.display()))
	tones(primary)
}
