import Color from "colorjs.io"
import tailwind from 'tailwindcss/colors'

const lch = (any) => {
	const color = new Color(any).to('oklch')
	return color.coords
}


const select = (points, i) => points.map(([x, coords]) => [x, coords.at(i)])

const print = points => points.forEach(p => console.log(p.join()))

console.log('colors = {')
for (const [color, accents] of Object.entries(tailwind)) {
	if (typeof accents != 'object') continue;
	const coords = Object.entries(accents).map(([tint, color]) => {
		const x = Number.parseInt(tint, 10) / 1000
		const coords = lch(color)
		return [x, coords]
	})
	const l = '[' + select(coords, 0).map(p => `(${p.join()})`).join() + ']'
	const c = '[' + select(coords, 1).map(p => `(${p.join()})`).join() + ']'
	const h = '[' + select(coords, 2).map(p => `(${p.join()})`).join() + ']'
	console.log(`'${color}': [${l}, ${c}, ${h}],`)
}
console.log('}')

console.log('l = {')
for (const [color, accents] of Object.entries(tailwind)) {
	if (typeof accents != 'object') continue;
	const coords = Object.entries(accents).map(([tint, color]) => {
		const x = Number.parseInt(tint, 10) / 1000
		const coords = lch(color)
		return [x, coords]
	})
	const l = '[' + select(coords, 0).map(p => `(${p.join()})`).join() + ']'
	const c = '[' + select(coords, 1).map(p => `(${p.join()})`).join() + ']'
	const h = '[' + select(coords, 2).map(p => `(${p.join()})`).join() + ']'
	console.log(`'${color}': ${l},`)
}
console.log('}')
console.log('c = {')
for (const [color, accents] of Object.entries(tailwind)) {
	if (typeof accents != 'object') continue;
	const coords = Object.entries(accents).map(([tint, color]) => {
		const x = Number.parseInt(tint, 10) / 1000
		const coords = lch(color)
		return [x, coords]
	})
	const l = '[' + select(coords, 0).map(p => `(${p.join()})`).join() + ']'
	const c = '[' + select(coords, 1).map(p => `(${p.join()})`).join() + ']'
	const h = '[' + select(coords, 2).map(p => `(${p.join()})`).join() + ']'
	console.log(`'${color}': ${c},`)
}
console.log('}')
console.log('h = {')
for (const [color, accents] of Object.entries(tailwind)) {
	if (typeof accents != 'object') continue;
	const coords = Object.entries(accents).map(([tint, color]) => {
		const x = Number.parseInt(tint, 10) / 1000
		const coords = lch(color)
		return [x, coords]
	})
	const l = '[' + select(coords, 0).map(p => `(${p.join()})`).join() + ']'
	const c = '[' + select(coords, 1).map(p => `(${p.join()})`).join() + ']'
	const h = '[' + select(coords, 2).map(p => `(${p.join()})`).join() + ']'
	console.log(`'${color}': ${h},`)
}
console.log('}')
