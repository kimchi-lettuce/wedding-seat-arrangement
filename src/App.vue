<template>
	<div id="app">
		<header>
			<h1>Wedding Seating Arrangement</h1>
			<div class="connection-status" :class="{ connected: isConnected, disconnected: !isConnected }">
				<span class="status-icon">{{ isConnected ? '🟢' : '🔴' }}</span>
				<span class="status-text">{{ isConnected ? 'Connected' : 'Disconnected' }}</span>
			</div>
			<div class="guest-count-tracker">
				<label class="count-label">
					Expected Guests:
					<input 
						:value="expectedGuestCount || '—'"
						type="text"
						class="count-input"
						disabled
					/>
				</label>
				<div class="count-display">
					<span>Actual: <strong :class="{ 'count-mismatch': guestCountMismatch }">{{ actualGuestCount }}</strong></span>
					<span v-if="guestCountMismatch" class="mismatch-warning">
						⚠️ {{ actualGuestCount - expectedGuestCount > 0 ? '+' : '' }}{{ actualGuestCount - expectedGuestCount }}
					</span>
				</div>
			</div>
			<div class="info-message">
				💡 <strong>Edit guests.json file directly</strong> - Changes sync automatically via WebSocket!
			</div>
			<div class="controls">
				<button @click="currentView = 'arrangement'" :class="{ active: currentView === 'arrangement' }">
					📋 Arrangement
				</button>
				<button @click="currentView = 'venue'" :class="{ active: currentView === 'venue' }">
					🏛️ Venue Layout
				</button>
				<button @click="addTable" v-if="currentView === 'arrangement'">+ Add Table</button>
				<button @click="exportForVendor" class="vendor-btn">📋 Export for Vendor</button>
			</div>
		</header>

		<!-- Arrangement View -->
		<div v-if="currentView === 'arrangement'" class="main-container">
			<!-- Tables (first one is the special "Unassigned Guests" table) -->
			<div class="tables-full-container">
				<TableCard
					v-for="(table, index) in tables"
					:key="table.id"
					:table="table"
					:is-guest-pool="table.isGuestPool"
					@remove="removeTable(index)"
					@update:guests="updateTableGuests(table.id, $event)"
					@update:name="updateTableName(table.id, $event)"
				/>
			</div>
		</div>

		<!-- Venue Layout View -->
		<VenueLayout v-if="currentView === 'venue'" :tables="tables" />
	</div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { io } from 'socket.io-client'
import TableCard from './components/TableCard.vue'
import VenueLayout from './components/VenueLayout.vue'

// State
const tables = ref([])
const isConnected = ref(false)
const currentView = ref('arrangement')
const expectedGuestCount = ref(null)
let nextGuestId = 1
let nextTableId = 1
let socket = null
let updateTimeout = null

// Special table ID for unassigned guests
const UNASSIGNED_TABLE_ID = -1

/**
 * Calculate actual total guest count
 */
const actualGuestCount = computed(() => {
	return tables.value.reduce((total, table) => {
		return total + table.guests.reduce((count, guest) => {
			if (guest.isGroup && guest.members) {
				return count + guest.members.length
			}
			return count + 1
		}, 0)
	}, 0)
})

/**
 * Check if guest count matches expected
 */
const guestCountMismatch = computed(() => {
	if (expectedGuestCount.value === null || expectedGuestCount.value === undefined) {
		return false
	}
	return actualGuestCount.value !== expectedGuestCount.value
})

/**
 * Watch for guest count mismatches and alert
 */
watch(guestCountMismatch, (mismatch) => {
	if (mismatch) {
		const message = `⚠️ Guest count mismatch!\n\nExpected: ${expectedGuestCount.value} guests\nActual: ${actualGuestCount.value} guests\nDifference: ${actualGuestCount.value - expectedGuestCount.value}`
		alert(message)
	}
})

/**
 * Connect to WebSocket server
 */
function connectWebSocket() {
	socket = io('http://localhost:3001')

	socket.on('connect', () => {
		console.log('✅ Connected to server')
		isConnected.value = true
	})

	socket.on('disconnect', () => {
		console.log('❌ Disconnected from server')
		isConnected.value = false
	})

	socket.on('data', (data) => {
		console.log('📥 Received data from server')
		loadData(data)
	})
}

/**
 * Load data and assign IDs
 */
function loadData(data) {
	// Load expected guest count
	expectedGuestCount.value = data.expectedGuestCount || null

	// Reset ID counters
	nextGuestId = 1
	nextTableId = 1

	// Create the "Unassigned Guests" table first
	const unassignedTable = {
		id: UNASSIGNED_TABLE_ID,
		name: 'Unassigned Guests',
		isGuestPool: true,
		guests: (data.guests || []).map(guest => ({
			...guest,
			id: nextGuestId++
		}))
	}

	// Transform regular tables to include IDs
	const regularTables = (data.tables || []).map(table => ({
		...table,
		id: nextTableId++,
		guests: (table.guests || []).map(guest => ({
			...guest,
			id: nextGuestId++
		}))
	}))

	// Combine: unassigned guests table first, then regular tables
	tables.value = [unassignedTable, ...regularTables]
}

/**
 * Send update to server (debounced)
 */
function sendUpdate() {
	if (updateTimeout) {
		clearTimeout(updateTimeout)
	}

	updateTimeout = setTimeout(() => {
		if (!socket || !isConnected.value) return

		// Find the unassigned guests table
		const unassignedTable = tables.value.find(t => t.isGuestPool)
		const regularTables = tables.value.filter(t => !t.isGuestPool)

		// Strip IDs before sending
		const data = {
			expectedGuestCount: expectedGuestCount.value,
			guests: unassignedTable ? unassignedTable.guests.map(({ id, ...guest }) => guest) : [],
			tables: regularTables.map(({ id, guests, ...table }) => ({
				...table,
				guests: guests.map(({ id, ...guest }) => guest)
			}))
		}

		socket.emit('update', data)
	}, 500)
}

// Watch for changes and send updates
watch([tables], () => {
	sendUpdate()
}, { deep: true })

/**
 * Add new table
 */
function addTable() {
	tables.value.push({
		id: nextTableId++,
		name: `Table ${tables.value.length + 1}`,
		guests: []
	})
}

/**
 * Remove table
 */
function removeTable(index) {
	// Prevent removing the unassigned guests table
	if (tables.value[index].isGuestPool) {
		return
	}
	
	const table = tables.value[index]
	
	// Prevent removing table with guests
	if (table.guests.length > 0) {
		alert('⚠️ Cannot delete table with guests!\n\nPlease move all guests off this table before deleting it.')
		return
	}
	
	if (confirm('Are you sure you want to remove this table?')) {
		tables.value.splice(index, 1)
	}
}

/**
 * Update table guests
 */
function updateTableGuests(tableId, newGuests) {
	const table = tables.value.find(t => t.id === tableId)
	if (table) {
		table.guests = newGuests
	}
}

/**
 * Update table name
 */
function updateTableName(tableId, newName) {
	const table = tables.value.find(t => t.id === tableId)
	if (table) {
		table.name = newName
		sendUpdate()
	}
}

/**
 * Export for vendor
 */
function exportForVendor() {
	let output = 'WEDDING SEATING ARRANGEMENT\n'
	output += '='.repeat(50) + '\n\n'

	tables.value.forEach(table => {
		output += `${table.name.toUpperCase()}\n`
		output += '-'.repeat(table.name.length) + '\n'

		if (table.guests.length === 0) {
			output += '(No guests assigned)\n'
		} else {
			let position = 1
			table.guests.forEach(guest => {
				if (guest.isGroup) {
					guest.members.forEach(memberName => {
						output += `${position}. ${memberName} (${guest.groupName})\n`
						position++
					})
				} else {
					output += `${position}. ${guest.name}\n`
					position++
				}
			})
		}

		output += '\n'
	})

	// Add summary
	const totalSeated = tables.value.reduce((sum, table) => {
		return sum + table.guests.reduce((guestSum, guest) => {
			return guestSum + (guest.isGroup ? guest.members.length : 1)
		}, 0)
	}, 0)

	const totalInPool = guestPool.value.reduce((sum, guest) => {
		return sum + (guest.isGroup ? guest.members.length : 1)
	}, 0)

	output += '='.repeat(50) + '\n'
	output += 'SUMMARY\n'
	output += '-'.repeat(50) + '\n'
	output += `Total guests: ${totalInPool + totalSeated}\n`
	output += `Seated: ${totalSeated}\n`
	output += `Unseated: ${totalInPool}\n`

	// Create download
	const blob = new Blob([output], { type: 'text/plain' })
	const url = URL.createObjectURL(blob)
	const a = document.createElement('a')
	a.href = url
	a.download = `wedding-seating-${new Date().toISOString().split('T')[0]}.txt`
	a.click()
	URL.revokeObjectURL(url)
}

// Lifecycle
onMounted(() => {
	connectWebSocket()
})

onUnmounted(() => {
	if (socket) {
		socket.disconnect()
	}
})
</script>

<style>
* {
	box-sizing: border-box;
	margin: 0;
	padding: 0;
}

body {
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
	background: #f5f5f5;
}

#app {
	min-height: 100vh;
	padding: 20px;
}

header {
	background: white;
	padding: 20px;
	border-radius: 8px;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	margin-bottom: 20px;
}

h1 {
	margin-bottom: 15px;
	color: #333;
}

.connection-status {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 10px 15px;
	border-radius: 6px;
	margin-bottom: 10px;
	border: 1px solid;
}

.connection-status.connected {
	background: #e8f5e9;
	border-color: #4CAF50;
}

.connection-status.disconnected {
	background: #ffebee;
	border-color: #f44336;
}

.status-icon {
	font-size: 16px;
}

.status-text {
	font-weight: 600;
	color: #333;
	font-size: 14px;
}

.guest-count-tracker {
	padding: 12px 15px;
	background: #e3f2fd;
	border: 2px solid #2196F3;
	border-radius: 6px;
	margin-bottom: 10px;
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-wrap: wrap;
	gap: 15px;
}

.count-label {
	display: flex;
	align-items: center;
	gap: 8px;
	font-weight: 600;
	color: #1565c0;
	font-size: 14px;
}

.count-input {
	padding: 6px 10px;
	border: 2px solid #2196F3;
	border-radius: 4px;
	font-size: 14px;
	width: 80px;
	font-weight: 600;
	background: #f5f5f5;
	cursor: not-allowed;
	text-align: center;
}

.count-input:focus {
	outline: none;
	border-color: #1976D2;
	box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1);
}

.count-display {
	display: flex;
	align-items: center;
	gap: 15px;
	font-size: 14px;
}

.count-display strong {
	font-size: 18px;
	color: #1976D2;
}

.count-display strong.count-mismatch {
	color: #f44336;
}

.mismatch-warning {
	background: #ffebee;
	color: #c62828;
	padding: 4px 10px;
	border-radius: 4px;
	font-weight: 600;
	border: 1px solid #ef5350;
}

.info-message {
	padding: 10px 15px;
	background: #fff3cd;
	border: 1px solid #ffc107;
	border-radius: 6px;
	color: #856404;
	font-size: 13px;
	margin-bottom: 15px;
}

.controls {
	display: flex;
	gap: 10px;
	flex-wrap: wrap;
}

button {
	padding: 10px 20px;
	background: #4CAF50;
	color: white;
	border: none;
	border-radius: 4px;
	cursor: pointer;
	font-size: 14px;
	font-weight: 500;
	transition: background 0.2s;
}

button:hover {
	background: #45a049;
}

button.active {
	background: #2e7d32;
}

.vendor-btn {
	background: #2196F3;
}

.vendor-btn:hover {
	background: #1976D2;
}

.main-container {
	display: flex;
	gap: 20px;
	align-items: flex-start;
}

.tables-full-container {
	flex: 1;
	display: grid;
	grid-template-columns: 350px repeat(auto-fill, minmax(300px, 1fr));
	gap: 20px;
	align-items: start;
}

/* First table (guest pool) takes up left sidebar */
.tables-full-container > :first-child {
	grid-row: span 3;
}

/* Dragging styles */
.sortable-ghost {
	opacity: 0.5;
	background: #c8e6c9;
}

.sortable-drag {
	opacity: 0.8;
}
</style>
