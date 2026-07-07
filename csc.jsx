import Color from 'colorjs.io'
import { h } from 'hastscript'
import { format } from 'hast-util-format'
import { toHtml } from 'hast-util-to-html'
import generate from './generator'


const indices = Array.from(new Array(9), (_, i) => i + 1)

// const neutral = new Color('oklch(56% 0.021 213.5)')
const neutral = new Color('#606060')
const primary = new Color('#00549C')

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
		tones: generate(primary),
		primary: true,
	},
	green: {
		name: 'Зелений',
		tones: generate(new Color('oklch(72.3% 0.219 149.579)')),
	},
	lime:  {
		name: 'Салатовий',
		tones: generate(new Color('oklch(76.8% 0.233 130.85)')),
		hide: true,
		optional: true,
	},
	amber: {
		name: 'Золотистий',
		tones: generate(new Color('oklch(82.8% 0.189 84.429)')),
		optional: true,
	},
	red: {
		name: 'Червоний (КНУ)',
		tones: generate(new Color('#E71516')),
		primary: true,
	},
}

const table = (
	<table class="palette">
		<thead>
			<th></th>
			{indices.map(i => <th scope="col">{i * 10} %</th>)}
		</thead>
		<tbody>
			{Object.values(palette).filter(({ hide }) => !hide).map(config => Palette(config))}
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

function Palette({ name, tones }) {
	return (
		<tr>
			<th scope="row">{name}</th>
			{tones.map(c => ColorCell(c))}
		</tr>
	)
}

function ColorCell(color) {
	return (
		<td style={`--color: ${color.toString({ format: 'oklch' })}`}>
			{ColorCaption(color)}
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
		return value.map(c => c.display())
	}

	return value
}
