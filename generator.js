import Color from 'colorjs.io'
import { tones } from './tones.js'

let format

window.addEventListener('load', () => {
	const paletteContainer = document.getElementById('palette')
	const colorContainers = paletteContainer.querySelectorAll('tbody tr')
	colorContainers.forEach(row => update(row))

	paletteContainer.addEventListener('input', (event) => {
		const row = event.target.closest('tr')
		update(row)
	})

	const formatSelect = document.getElementById('format-select')
	formatSelect.addEventListener('change', (event) => {
		const { value } = event.target
		format = value || undefined
		updateAll(paletteContainer)
	})

	const addRowButton = document.getElementById('add-row-button')
	addRowButton.addEventListener('click', () => {
		const tableBody = paletteContainer.querySelector('tbody')
		const lastRow = tableBody.querySelector('tr:last-of-type')
		const newRow = lastRow.cloneNode(true)

		const nameInput = newRow.querySelector('input[name="name"]')
		const colorIndex = parseInt(nameInput.value.match(/\d+$/)?.at(0) ?? 0, 10)
		nameInput.value = nameInput.value.replace(/\s?\d*$/, ' ' + (colorIndex + 1))

		lastRow.insertAdjacentElement('afterend', newRow)
	})

	const exportButton = document.getElementById('export-button')
	exportButton.addEventListener('click', () => {
		exportFile(paletteContainer)
	})
})

/**
 * @param {HTMLTableRowElement} row
 */
function update(row) {
	const container = row.closest('table')
	const values = Array.from(container.querySelectorAll('thead data'),
		({ value }) => parseFloat(value))

	const colorInput = row.querySelector('input[name="color"]')
	const colorRepr = colorInput.value

	let color
	try {
		color = new Color(colorRepr)
		colorInput.removeAttribute('aria-invalid')
	} catch {
		// Could not parse a color error:
		// likely an incomplete input.
		colorInput.setAttribute('aria-invalid', true)
		return
	}

	const tone = tones(color)
	const colorElements = row.querySelectorAll('td data.color')
	colorElements.forEach((colorElement, i) => {
		const value = values[i]
		const colorRepr = tone(value).toString({ format })
		colorElement.value = colorRepr
		colorElement.style.setProperty('--color', colorRepr)
		// cell.textContent = colorRepr
	})
}

function updateAll(container) {
	container.querySelectorAll('tbody tr').forEach(row => update(row))
}

/**
 * @param {HTMLTableElement} container
 */
function exportFile(container) {
	const values = Array.from(container.querySelectorAll('thead data'),
		({ value }) => parseFloat(value))

	const result = {}
	palette.querySelectorAll('tbody tr').forEach(colorRow => {
		const name = colorRow.querySelector('input[name="name"]').value
		const tones = Array.from(colorRow.querySelectorAll('td data.tone'),
			colorElement => colorElement.value)

		values.forEach((value, i) => {
			const key = `${name} ${100 * value}%`
			const tone = tones[i]
			result[key] = tone
		})
	})

	const fileData = JSON.stringify(result, null, 2)
	const fileName = `palette-${new Date().toISOString()}.json`
	downloadText(fileName, fileData)
}

/**
 * @param {string} filename
 * @param {string} text
 */
function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/plaincharset=utf-8" })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()

  URL.revokeObjectURL(url)
}
