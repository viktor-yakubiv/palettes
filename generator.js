import Color from 'colorjs.io'
import { tones } from './tones.js'

const format = undefined

window.addEventListener('load', () => {
	const paletteContainer = document.getElementById('palette')
	const colorContainers = paletteContainer.querySelectorAll('tbody tr')
	colorContainers.forEach(row => update(row))
})

/**
 * @param {HTMLTableRowElement} row
 */
function update(row) {
	const container = row.closest('table')
	const values = Array.from(container.querySelectorAll('thead data'), ({ value }) => parseFloat(value))

	const colorInput = row.querySelector('input')
	const colorRepr = colorInput.value
	const color = new Color(colorRepr)

	const tone = tones(color)
	const toneElements = row.querySelectorAll('td')
	toneElements.forEach((cell, i) => {
		const value = values[i]
		const colorRepr = tone(value).toString({ format })
		cell.style.setProperty('--color', colorRepr)
		cell.textContent = colorRepr
	})
}
