import Color from 'colorjs.io'
import { tones } from './tones.js'

const format = undefined

window.addEventListener('load', () => {
	const paletteContainer = document.getElementById('palette')
	const colorContainers = paletteContainer.querySelectorAll('tbody tr')
	colorContainers.forEach(row => update(row))

	paletteContainer.addEventListener('input', (event) => {
		const row = event.target.closest('tr')
		update(row)
	})

	const addRowButton = document.getElementById('add-row-button')
	addRowButton.addEventListener('click', () => {
		const tableBody = paletteContainer.querySelector('tbody')
		const lastRow = tableBody.querySelector('tr:last-of-type')
		lastRow.insertAdjacentElement('afterend', lastRow.cloneNode(true))
	})
})

/**
 * @param {HTMLTableRowElement} row
 */
function update(row) {
	const container = row.closest('table')
	const values = Array.from(container.querySelectorAll('thead data'), ({ value }) => parseFloat(value))

	const colorInput = row.querySelector('input')
	const colorRepr = colorInput.value

	let color
	try {
		color = new Color(colorRepr)
	} catch {
		// Could not parse a color error:
		// likely an incomplete input.
		return
	}

	const tone = tones(color)
	const toneElements = row.querySelectorAll('td')
	toneElements.forEach((cell, i) => {
		const value = values[i]
		const colorRepr = tone(value).toString({ format })
		cell.style.setProperty('--color', colorRepr)
		// cell.textContent = colorRepr
	})
}
