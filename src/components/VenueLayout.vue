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
					class="table-circle"
					:style="{ left: table.left, top: table.top }"
					@mouseenter="hoveredTable = table.number"
					@mouseleave="hoveredTable = null"
				>
					<span class="table-number">{{ table.number }}</span>
					
					<!-- Tooltip -->
					<div v-if="hoveredTable === table.number" class="tooltip">
						<div class="tooltip-header">Table {{ table.number }}</div>
						<div v-if="getTableGuests(table.number).length > 0" class="tooltip-content">
							<div v-for="(guest, idx) in getTableGuests(table.number)" :key="idx" class="tooltip-guest">
								<span class="tooltip-order">{{ idx + 1 }}.</span>
								<span v-if="guest.isGroup">
									<strong>{{ guest.groupName }}</strong>
									<span class="tooltip-members">({{ guest.members.join(', ') }})</span>
								</span>
								<span v-else>{{ guest.name }}</span>
							</div>
						</div>
						<div v-else class="tooltip-empty">No guests assigned</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
	tables: {
		type: Array,
		required: true
	}
})

const hoveredTable = ref(null)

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
</script>

<style scoped>
.venue-layout {
	background: white;
	padding: 20px;
	border-radius: 8px;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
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

.table-circle {
	position: absolute;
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
	transform: translate(-50%, -50%);
	z-index: 1;
}

.table-circle:hover {
	background: #4CAF50;
	color: white;
	transform: translate(-50%, -50%) scale(1.1);
	z-index: 10;
}

.table-number {
	pointer-events: none;
}

.tooltip {
	position: absolute;
	top: 100%;
	left: 50%;
	transform: translateX(-50%);
	margin-top: 10px;
	background: white;
	border: 2px solid #4CAF50;
	border-radius: 8px;
	padding: 12px;
	min-width: 200px;
	max-width: 300px;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
	z-index: 100;
	pointer-events: none;
}

.tooltip-header {
	font-weight: bold;
	color: #4CAF50;
	margin-bottom: 8px;
	padding-bottom: 8px;
	border-bottom: 1px solid #e0e0e0;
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
	gap: 6px;
	align-items: flex-start;
}

.tooltip-order {
	color: #4CAF50;
	font-weight: bold;
	flex-shrink: 0;
}

.tooltip-members {
	font-size: 11px;
	color: #666;
	display: block;
	margin-left: 4px;
}

.tooltip-empty {
	font-size: 13px;
	color: #999;
	font-style: italic;
}
</style>

