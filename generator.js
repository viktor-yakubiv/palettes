import Color from 'colorjs.io'
import { tones } from './tones.js'

const LOCAL_STORAGE_KEY = 'palette'

const displayFormatSelect = () => document.getElementById('format-select')
const displayFormat = () => displayFormatSelect().value ?? undefined

const paletteContainer = () =>
	document.getElementById('palette')

const valueContainers = (container) =>
	Array.from((container ?? paletteContainer()).querySelectorAll('thead data'))

const values = (container) => valueContainers(container)
	.map(({ value }) => parseFloat(value))

const colorContainers = (container) =>
	Array.from((container ?? paletteContainer()).querySelectorAll('tbody tr'))

const toneElements = (container) =>
	Array.from((container ?? paletteContainer()).querySelectorAll('data.color'))

const colorNameInput = (container) =>
	container.querySelector('input[name="name"]')

const colorBaseInput = (container) =>
	container.querySelector('input[name="color"]')

window.addEventListener('load', () => {
	const container = paletteContainer()

	container.addEventListener('input', (event) => {
		const row = event.target.closest('tr')
		update(row)
	})

	const formatSelect = document.getElementById('format-select')
	formatSelect.addEventListener('change', () => { updateAll(container) })

	const addRowButton = document.getElementById('add-row-button')
	addRowButton.addEventListener('click', () => { addColor(container) })

	const exportButton = document.getElementById('export-button')
	exportButton.addEventListener('click', () => { exportFile(container) })

	try {
		restoreMemory()
	} catch {
		// Restoration error
	}

	updateAll(container)
})

/**
 * @param {HTMLTableRowElement} row
 */
function update(row) {
	const container = row.closest('table')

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
	const format = displayFormat()
	const colorElements = row.querySelectorAll('td data.color')
	colorElements.forEach((colorElement, i) => {
		const value = values(container)[i]
		const colorRepr = tone(value).toString({ format })
		colorElement.value = colorRepr
		colorElement.style.setProperty('--color', colorRepr)
		// cell.textContent = colorRepr
	})

	saveMemory()
}

function updateAll(container) {
	colorContainers(container ?? paletteContainer()).forEach(row => update(row))
}

/**
 * @param {HTMLTableElement} container
 */
function exportFile(container) {
	const result = colorContainers(container).map(colorContainer => {
		const name = colorNameInput(colorContainer).value
		const base = colorBaseInput(colorContainer).value
		const tones = toneElements(colorContainer)
			.map(toneElement => toneElement.value)

		return {
			name,
			base,
			tones: Object.fromEntries(values().map((value, i) => {
				const key = `${100 * value}%`
				const tone = tones[i]
				return [key, tone]
			}))
		}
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

function addColor(container) {
	if (container == null) container = paletteContainer()
	const tableBody = container.querySelector('tbody')
	const lastRow = tableBody.querySelector('tr:last-of-type')
	const newRow = lastRow.cloneNode(true)

	const nameInput = newRow.querySelector('input[name="name"]')
	const colorIndex = parseInt(nameInput.value.match(/\d+$/)?.at(0) ?? 0, 10)
	nameInput.value = nameInput.value.replace(/\s?\d*$/, ' ' + (colorIndex + 1))

	lastRow.insertAdjacentElement('afterend', newRow)

	return newRow
}

function saveMemory(storageKey = LOCAL_STORAGE_KEY) {
	const config = {
		values: values(),
		colors: colorContainers().map((container) => ({
			name: container.querySelector('input[name="name"]').value,
			base: container.querySelector('input[name="color"]').value,
		})),
	}
	window.localStorage.setItem(storageKey, JSON.stringify(config))
}

function restoreMemory(storageKey = LOCAL_STORAGE_KEY) {
	const data = window.localStorage.getItem(storageKey)
	const config = JSON.parse(data)

	const rows = colorContainers()
	config.colors.forEach(({ name, base }, i) => {
		const row = rows[i] ?? addColor()
		colorNameInput(row).value = name
		colorBaseInput(row).value = base
	})
}
