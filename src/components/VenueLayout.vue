<template>
	<div class="venue-layout">
		<h2>Venue Layout</h2>
		<div class="venue-container">
			<!-- Venue rectangle -->
			<div class="venue-room">
				<!-- DJ Area -->
				<div class="dj-area">
					<div class="dj-booth">DJ</div>
					<div class="dj-label">3x2m area DJ</div>
				</div>

				<!-- Dance Floor -->
				<div class="dance-floor">
					<span>Dance Floor 5 x 5 m</span>
					<div class="bridal-section">Bridal</div>
				</div>

			<!-- Tables -->
			<div 
				v-for="table in tablePositions" 
				:key="table.number"
				class="table-wrapper"
				:style="{ left: table.left, top: table.top }"
			>
				<Tippy
					:content="getTooltipContent(table.number)"
					:allowHTML="true"
					interactive
					theme="custom"
					placement="bottom"
					:delay="[300, 0]"
					:maxWidth="450"
				>
					<div class="table-circle">
						<span class="table-number">{{ table.number }}</span>
					</div>
				</Tippy>
			</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, h } from 'vue'
import { Tippy } from 'vue-tippy'
import 'tippy.js/dist/tippy.css'

const props = defineProps({
	tables: {
		type: Array,
		required: true
	}
})

// Hardcoded table positions based on the layout image
const tablePositions = [
	// Left column (tables 1-4)
	{ number: 1, left: '8%', top: '10%' },
	{ number: 2, left: '8%', top: '35%' },
	{ number: 3, left: '8%', top: '60%' },
	{ number: 4, left: '18%', top: '60%' },
	
	// Second column (tables 5-10)
	{ number: 5, left: '18%', top: '35%' },
	{ number: 6, left: '18%', top: '10%' },
	{ number: 7, left: '28%', top: '10%' },
	{ number: 8, left: '28%', top: '35%' },
	{ number: 9, left: '28%', top: '60%' },
	{ number: 10, left: '38%', top: '60%' },
	
	// Third column (tables 11)
	{ number: 11, left: '38%', top: '35%' },
	
	// Fourth column (tables 12-14)
	{ number: 12, left: '60%', top: '10%' },
	{ number: 13, left: '60%', top: '40%' },
	{ number: 14, left: '60%', top: '65%' },
	
	// Fifth column (tables 15-19)
	{ number: 15, left: '70%', top: '35%' },
	{ number: 16, left: '70%', top: '10%' },
	{ number: 17, left: '80%', top: '10%' },
	{ number: 18, left: '80%', top: '35%' },
	{ number: 19, left: '80%', top: '65%' },
	
	// Right column (tables 20-22)
	{ number: 20, left: '90%', top: '65%' },
	{ number: 21, left: '90%', top: '35%' },
	{ number: 22, left: '90%', top: '10%' },
]

/**
 * Get guests for a specific table number
 */
function getTableGuests(tableNumber) {
	const table = props.tables.find(t => t.name === `Table ${tableNumber}`)
	return table ? table.guests : []
}

/**
 * Get all individuals for a table (breaking apart groups)
 */
function getTableIndividuals(tableNumber) {
	const guests = getTableGuests(tableNumber)
	const individuals = []
	
	guests.forEach(guest => {
		if (guest.isGroup && guest.members) {
			// Add each member as an individual
			guest.members.forEach(member => {
				individuals.push({
					name: member.name,
					ageCategory: member.ageCategory || 'adult',
					dietaryRestrictions: member.dietaryRestrictions,
					notes: guest.notes || member.notes
				})
			})
		} else {
			// Add the individual guest
			individuals.push({
				name: guest.name,
				ageCategory: guest.ageCategory || 'adult',
				dietaryRestrictions: guest.dietaryRestrictions,
				notes: guest.notes
			})
		}
	})
	
	return individuals
}

/**
 * Get human-readable label for age category
 */
function getAgeCategoryLabel(category) {
	const labels = {
		adult: '👤 Adult',
		teenager: '🧑 Teen',
		child: '🧒 Child',
		baby: '👶 Baby'
	}
	return labels[category] || labels.adult
}

/**
 * Generate HTML content for tooltip
 */
function getTooltipContent(tableNumber) {
	const individuals = getTableIndividuals(tableNumber)
	
	if (individuals.length === 0) {
		return `<div class="tooltip-header">Table ${tableNumber}</div><div class="tooltip-empty">No guests assigned</div>`
	}
	
	let html = `<div class="tooltip-header">Table ${tableNumber}</div><div class="tooltip-content">`
	
	individuals.forEach((person, idx) => {
		html += `<div class="tooltip-guest">`
		html += `<span class="tooltip-order">${idx + 1}.</span>`
		html += `<div class="tooltip-guest-info">`
		html += `<div class="tooltip-guest-name">${escapeHtml(person.name)}</div>`
		html += `<div class="tooltip-guest-details">`
		html += `<span class="tooltip-age-badge age-${person.ageCategory}">${getAgeCategoryLabel(person.ageCategory)}</span>`
		
		if (person.dietaryRestrictions) {
			html += `<span class="tooltip-dietary">🍽️ ${escapeHtml(person.dietaryRestrictions)}</span>`
		}
		
		if (person.notes) {
			html += `<span class="tooltip-notes">📝 ${escapeHtml(person.notes)}</span>`
		}
		
		html += `</div></div></div>`
	})
	
	html += `</div>`
	
	return html
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
	const div = document.createElement('div')
	div.textContent = text
	return div.innerHTML
}
</script>

<style scoped>
.venue-layout {
	background: white;
	padding: 20px;
	border-radius: 8px;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	margin-bottom: 500px;
}

.venue-layout h2 {
	margin-bottom: 20px;
	color: #333;
}

.venue-container {
	width: 100%;
	max-width: 1200px;
	margin: 0 auto;
}

.venue-room {
	position: relative;
	width: 100%;
	height: 600px;
	background: #f5f5f5;
	border: 3px solid #333;
	border-radius: 4px;
}

.dj-area {
	position: absolute;
	top: 15px;
	left: 50%;
	transform: translateX(-50%);
	text-align: center;
}

.dj-booth {
	width: 120px;
	height: 80px;
	background: #ffc107;
	border: 2px solid #333;
	display: flex;
	align-items: center;
	justify-content: center;
	font-weight: bold;
	font-size: 18px;
	margin-bottom: 5px;
}

.dj-label {
	font-size: 11px;
	color: #666;
}

.dance-floor {
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 180px;
	height: 180px;
	background: rgba(33, 150, 243, 0.1);
	border: 2px dashed #2196F3;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	font-size: 12px;
	color: #1976D2;
	font-weight: 500;
}

.bridal-section {
	margin-top: 10px;
	padding: 4px 12px;
	background: #ff4081;
	color: white;
	border-radius: 4px;
	font-size: 11px;
	font-weight: bold;
}

.table-wrapper {
	position: absolute;
	transform: translate(-50%, -50%);
	z-index: 1;
}

.table-circle {
	width: 50px;
	height: 50px;
	background: white;
	border: 3px solid #4CAF50;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-weight: bold;
	font-size: 16px;
	color: #2e7d32;
	cursor: pointer;
	transition: all 0.2s;
}

.table-circle:hover {
	background: #4CAF50;
	color: white;
	transform: scale(1.1);
}

.table-wrapper:hover {
	z-index: 10;
}

.table-number {
	pointer-events: none;
}

.tooltip-empty {
	font-size: 13px;
	color: #999;
	font-style: italic;
}
</style>

<!-- Tippy tooltip styles (must be unscoped because tippy renders outside component) -->
<style>
/* Custom Tippy theme */
.tippy-box[data-theme~='custom'] {
	background: white;
	border: 2px solid #4CAF50;
	border-radius: 8px;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
	font-size: 13px;
	max-height: 500px;
	overflow-y: auto;
}

.tippy-box[data-theme~='custom'][data-placement^='bottom'] > .tippy-arrow::before {
	border-bottom-color: #4CAF50;
}

.tippy-box[data-theme~='custom'][data-placement^='top'] > .tippy-arrow::before {
	border-top-color: #4CAF50;
}

.tippy-box[data-theme~='custom'][data-placement^='left'] > .tippy-arrow::before {
	border-left-color: #4CAF50;
}

.tippy-box[data-theme~='custom'][data-placement^='right'] > .tippy-arrow::before {
	border-right-color: #4CAF50;
}

.tippy-box[data-theme~='custom'] .tippy-content {
	padding: 12px;
	color: #333;
}

.tooltip-header {
	font-weight: bold;
	color: #4CAF50;
	margin-bottom: 8px;
	padding-bottom: 8px;
	border-bottom: 1px solid #e0e0e0;
	font-size: 14px;
}

.tooltip-content {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.tooltip-guest {
	font-size: 13px;
	color: #333;
	display: flex;
	gap: 8px;
	align-items: flex-start;
	padding: 6px 0;
	border-bottom: 1px solid #f0f0f0;
}

.tooltip-guest:last-child {
	border-bottom: none;
}

.tooltip-order {
	color: #4CAF50;
	font-weight: bold;
	flex-shrink: 0;
	min-width: 20px;
}

.tooltip-guest-info {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.tooltip-guest-name {
	font-weight: 600;
	color: #2e7d32;
}

.tooltip-guest-details {
	display: flex;
	flex-direction: column;
	gap: 3px;
	font-size: 11px;
}

.tooltip-age-badge {
	display: inline-block;
	padding: 2px 8px;
	border-radius: 4px;
	font-weight: 500;
	font-size: 10px;
	width: fit-content;
}

.tooltip-age-badge.age-adult {
	background: #e3f2fd;
	color: #1565c0;
}

.tooltip-age-badge.age-teenager {
	background: #f3e5f5;
	color: #6a1b9a;
}

.tooltip-age-badge.age-child {
	background: #fff3e0;
	color: #e65100;
}

.tooltip-age-badge.age-baby {
	background: #fce4ec;
	color: #c2185b;
}

.tooltip-dietary {
	color: #f57c00;
	font-style: italic;
	display: flex;
	align-items: center;
	gap: 4px;
}

.tooltip-notes {
	color: #666;
	display: flex;
	align-items: center;
	gap: 4px;
}

.tooltip-empty {
	font-size: 13px;
	color: #999;
	font-style: italic;
	padding: 8px 0;
}
</style>

