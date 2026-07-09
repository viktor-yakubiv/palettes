import Color from 'colorjs.io'
import { h } from 'hastscript'
import { format } from 'hast-util-format'
import { toHtml } from 'hast-util-to-html'
import generate, { tones } from './generator'

const range = (start, stop, step = 1) =>
	Array.from(Array((stop - start) / step + 1), (_, i) => start + i * step)

// const values = [0.10, 0.20, 0.30, 0.40, 0.50, 0.60, 0.70, 0.80, 0.90]
const values = [
	0.05,
	0.10,
	0.15,
	0.20,
	0.25,
	0.30,
	0.40,
	0.50,
	0.60,
	0.70,
	0.80,
	0.90,
	0.95,
]

// const neutral = new Color('oklch(56% 0.021 213.5)')
const neutral = new Color('#606060')
const primary = new Color('#00549C')

const primaryTone = tones(primary, { chromaScaleFactor: 1 })

const parameters = {
	values,
	// minLightness: 28,
	// maxLightness: 95,
}

const palette = {
	neutral: {
		name: 'Нейтральний',
		tones: generate(neutral, {
			minLightness: 20,
			maxLightness: 90,
			minChroma: 0.01,
			chromaVarianceFactor: 0,
		}),
	},
	blue:  {
		name: 'Синій',
		tones: values.map(x => primaryTone(x)),
		primary: true,
	},
	green: {
		name: 'Зелений',
		tones: generate(new Color('oklch(71.55% 0.219 149.579)'), parameters),
	},
	lime:  {
		name: 'Салатовий',
		tones: generate(new Color('oklch(76.80% 0.233 130.85)'), parameters),
		hide: true,
		optional: true,
	},
	amber: {
		name: 'Золотистий',
		tones: generate(new Color('oklch(80.55% 0.189  84.4)'), parameters),
		optional: true,
	},
	red: {
		name: 'Червоний (КНУ)',
		tones: generate(new Color('#E71516'), parameters),
		primary: true,
	},
}

const table = (
	<table class="palette">
		<thead>
			<th></th>
			{values.map(i => <th scope="col">{100 * i} %</th>)}
		</thead>
		<tbody>
			{Object.values(palette)
				.filter(({ hide }) => !hide)
				.map(config => Palette({ ...config, format: 'oklch' }))}
		</tbody>
	</table>
)
const page = (
	<html>
		<head>
			<link rel="stylesheet" href="palette.css" />
			<script type="application/json">
				{JSON.stringify(palette, stringifyColor, 2)}
			</script>
		</head>
		<body>
			<h1>Палітра кольорів</h1>
			{table}
		</body>
	</html>
)

console.log('<!doctype html>')
console.log(toHtml(page))

function Palette({ name, tones, format }) {
	return (
		<tr>
			<th scope="row">{name}</th>
			{tones.map(color => ColorCell({ color, format }))}
		</tr>
	)
}

function ColorCell({ color, format }) {
	return (
		<td style={`--color: ${color.toString({ format })}`}>
			{color.toString({ format })}
		</td>
	)
}

function ColorCaption(color) {
	const lch = color.toString({ format: 'oklch' })
	let [lightness, chroma, hue] = lch.slice(6, -1).split(' ')
	lightness = parseFloat(lightness.slice(0, -1)).toFixed(2) + ' %'
	chroma = parseFloat(chroma).toFixed(3)
	hue = parseFloat(hue).toFixed(2) + '°'

	return (
		<dl>
			<div>
				<dt>L</dt><dd>{lightness}</dd>
			</div>
			<div>
				<dt>C</dt><dd>{chroma}</dd>
			</div>
			<div>
				<dt>H</dt><dd>{hue}</dd>
			</div>
		</dl>
	)
}

function stringifyColor(key, value) {
	if (key === 'tones') {
		return value.map(c => c.toString({ format: 'hex' }))
	}

	return value
}
