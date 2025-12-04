<template>
	<div id="app">
		<header>
			<div class="header-top">
				<h1>Wedding Seating Arrangement</h1>
				<div class="header-meta">
					<div class="connection-status" :class="{ connected: isConnected, disconnected: !isConnected }">
						{{ isConnected ? '🟢' : '🔴' }}
					</div>
					<div class="guest-count-compact">
						<span class="count-item">
							Expected: <strong>{{ expectedGuestCount || '—' }}</strong>
						</span>
						<span class="count-divider">|</span>
						<span class="count-item">
							Actual: <strong :class="{ 'count-mismatch': guestCountMismatch }">{{ actualGuestCount }}</strong>
						</span>
						<span v-if="guestCountMismatch" class="mismatch-badge">
							⚠️ {{ actualGuestCount - expectedGuestCount > 0 ? '+' : '' }}{{ actualGuestCount - expectedGuestCount }}
						</span>
					</div>
				</div>
			</div>

			<div class="age-breakdown">
				<div class="age-stat">
					<span class="age-icon">👤</span>
					<span class="age-label">Adults</span>
					<span class="age-count">{{ ageCategoryCounts.adult }}</span>
					<span class="price-input-wrapper">
						<span class="price-prefix">$</span>
						<input 
							type="number" 
							v-model.number="pricePerCategory.adult"
							class="price-input"
							placeholder="0"
							min="0"
							step="0.01"
						/>
					</span>
				</div>
				<div class="age-stat">
					<span class="age-icon">🧑</span>
					<span class="age-label">Teenagers</span>
					<span class="age-count">{{ ageCategoryCounts.teenager }}</span>
					<span class="price-input-wrapper">
						<span class="price-prefix">$</span>
						<input 
							type="number" 
							v-model.number="pricePerCategory.teenager"
							class="price-input"
							placeholder="0"
							min="0"
							step="0.01"
						/>
					</span>
				</div>
				<div class="age-stat">
					<span class="age-icon">🧒</span>
					<span class="age-label">Children</span>
					<span class="age-count">{{ ageCategoryCounts.child }}</span>
					<span class="price-input-wrapper">
						<span class="price-prefix">$</span>
						<input 
							type="number" 
							v-model.number="pricePerCategory.child"
							class="price-input"
							placeholder="0"
							min="0"
							step="0.01"
						/>
					</span>
				</div>
				<div class="age-stat">
					<span class="age-icon">👶</span>
					<span class="age-label">Babies</span>
					<span class="age-count">{{ ageCategoryCounts.baby }}</span>
					<span class="price-input-wrapper">
						<span class="price-prefix">$</span>
						<input 
							type="number" 
							v-model.number="pricePerCategory.baby"
							class="price-input"
							placeholder="0"
							min="0"
							step="0.01"
						/>
					</span>
				</div>
			</div>

			<div class="total-price-section">
				<div class="total-price-label">Total Estimated Cost:</div>
				<div class="total-price-amount">${{ totalPrice.toFixed(2) }}</div>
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
				<button @click="exportForVendorJSON" class="vendor-btn">📋 Export for Vendor JSON</button>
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
const pricePerCategory = ref({
	adult: 0,
	teenager: 0,
	child: 0,
	baby: 0
})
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
 * Calculate counts by age category
 */
const ageCategoryCounts = computed(() => {
	const counts = {
		adult: 0,
		teenager: 0,
		child: 0,
		baby: 0
	}

	tables.value.forEach(table => {
		table.guests.forEach(guest => {
			if (guest.isGroup && guest.members) {
				// Count each member in the group
				guest.members.forEach(member => {
					const category = member.ageCategory || 'adult'
					counts[category]++
				})
			} else {
				// Count individual guest
				const category = guest.ageCategory || 'adult'
				counts[category]++
			}
		})
	})

	return counts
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
 * Calculate total price based on counts and prices
 */
const totalPrice = computed(() => {
	return (
		ageCategoryCounts.value.adult * (pricePerCategory.value.adult || 0) +
		ageCategoryCounts.value.teenager * (pricePerCategory.value.teenager || 0) +
		ageCategoryCounts.value.child * (pricePerCategory.value.child || 0) +
		ageCategoryCounts.value.baby * (pricePerCategory.value.baby || 0)
	)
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

	// Load price per category
	if (data.pricePerCategory) {
		pricePerCategory.value = {
			adult: data.pricePerCategory.adult || 0,
			teenager: data.pricePerCategory.teenager || 0,
			child: data.pricePerCategory.child || 0,
			baby: data.pricePerCategory.baby || 0
		}
	}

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
			pricePerCategory: pricePerCategory.value,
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

// Watch for price changes
watch(pricePerCategory, () => {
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
 * Escape CSV field (handle quotes and commas)
 */
function escapeCsvField(field) {
	if (field === null || field === undefined) {
		return ''
	}
	const str = String(field)
	if (str.includes(',') || str.includes('"') || str.includes('\n')) {
		return `"${str.replace(/"/g, '""')}"`
	}
	return str
}

/**
 * Sort tables for export (Bridal Table first, then numbered tables, then Crew Table)
 */
function sortTablesForExport(tables) {
	return [...tables].sort((a, b) => {
		const aName = a.name.toLowerCase()
		const bName = b.name.toLowerCase()
		
		// Bridal Table comes first
		if (aName.includes('bridal')) return -1
		if (bName.includes('bridal')) return 1
		
		// Crew Table comes last
		if (aName.includes('crew')) return 1
		if (bName.includes('crew')) return -1
		
		// Extract numbers from table names for numeric sorting
		const aMatch = a.name.match(/\d+/)
		const bMatch = b.name.match(/\d+/)
		
		if (aMatch && bMatch) {
			return parseInt(aMatch[0]) - parseInt(bMatch[0])
		}
		
		// If one has a number and the other doesn't, number comes first
		if (aMatch) return -1
		if (bMatch) return 1
		
		// Otherwise, alphabetical
		return a.name.localeCompare(b.name)
	})
}

/**
 * Export for vendor - generates two CSV files
 */
function exportForVendor() {
	const dateStr = new Date().toISOString().split('T')[0]
	
	// Filter out guest pool table and sort
	const regularTables = sortTablesForExport(tables.value.filter(t => !t.isGuestPool))
	
	// Build seating arrangement CSV
	let seatingCsv = 'Guest Name,Indicate if teenager, child, infant, highchair required\n'
	const dietaryRows = []
	
	regularTables.forEach(table => {
		let seatNumber = 1
		
		// Add table name as a header row
		seatingCsv += `${escapeCsvField(table.name)},\n`
		
		table.guests.forEach(guest => {
			if (guest.isGroup && guest.members) {
				guest.members.forEach(member => {
					const name = member.name || ''
					const ageCategory = member.ageCategory || 'adult'
					// Only show age category if not adult (blank for adults)
					const ageDisplay = ageCategory === 'baby' ? 'high chair' : ageCategory === 'adult' ? '' : ageCategory
					
					seatingCsv += `${escapeCsvField(name)},${escapeCsvField(ageDisplay)}\n`
					
					// Add to dietary requirements if they have restrictions
					if (member.dietaryRestrictions) {
						dietaryRows.push({
							name: name,
							tableNumber: table.name,
							seatNumber: seatNumber,
							dietaryRequirement: member.dietaryRestrictions
						})
					}
					
					seatNumber++
				})
			} else {
				const name = guest.name || ''
				const ageCategory = guest.ageCategory || 'adult'
				// Only show age category if not adult (blank for adults)
				const ageDisplay = ageCategory === 'baby' ? 'high chair' : ageCategory === 'adult' ? '' : ageCategory
				
				seatingCsv += `${escapeCsvField(name)},${escapeCsvField(ageDisplay)}\n`
				
				// Add to dietary requirements if they have restrictions
				if (guest.dietaryRestrictions) {
					dietaryRows.push({
						name: name,
						tableNumber: table.name,
						seatNumber: seatNumber,
						dietaryRequirement: guest.dietaryRestrictions
					})
				}
				
				seatNumber++
			}
		})
		
		// Add blank row between tables for readability
		seatingCsv += ',\n'
	})
	
	// Build dietary requirements CSV
	let dietaryCsv = 'Name,Table Number,Seat Number,Dietary Requirement\n'
	dietaryRows.forEach(row => {
		dietaryCsv += `${escapeCsvField(row.name)},${escapeCsvField(row.tableNumber)},${escapeCsvField(row.seatNumber)},${escapeCsvField(row.dietaryRequirement)}\n`
	})
	
	// Download seating arrangement CSV
	const seatingBlob = new Blob([seatingCsv], { type: 'text/csv;charset=utf-8;' })
	const seatingUrl = URL.createObjectURL(seatingBlob)
	const seatingLink = document.createElement('a')
	seatingLink.href = seatingUrl
	seatingLink.download = `wedding-seating-${dateStr}.csv`
	seatingLink.click()
	URL.revokeObjectURL(seatingUrl)
	
	// Download dietary requirements CSV (if there are any)
	if (dietaryRows.length > 0) {
		setTimeout(() => {
			const dietaryBlob = new Blob([dietaryCsv], { type: 'text/csv;charset=utf-8;' })
			const dietaryUrl = URL.createObjectURL(dietaryBlob)
			const dietaryLink = document.createElement('a')
			dietaryLink.href = dietaryUrl
			dietaryLink.download = `wedding-dietary-requirements-${dateStr}.csv`
			dietaryLink.click()
			URL.revokeObjectURL(dietaryUrl)
		}, 100)
	}
}

/**
 * Export for vendor JSON - generates a JSON file mapping full names to table numbers
 */
function exportForVendorJSON() {
	const dateStr = new Date().toISOString().split('T')[0]
	
	// Filter out guest pool table and crew tables
	const regularTables = tables.value.filter(t => {
		if (t.isGuestPool) return false
		const tableNameLower = (t.name || '').toLowerCase()
		return !tableNameLower.includes('crew')
	})
	
	/**
	 * Transform table name to remove "Table" prefix
	 * Examples: "Table 1" -> "1", "Bridal Table" -> "Bridal", "Table 5" -> "5"
	 */
	function transformTableName(tableName) {
		if (!tableName) return tableName
		
		// Remove "Table" prefix (case-insensitive) and trim whitespace
		let transformed = tableName.replace(/^table\s+/i, '').trim()
		transformed = transformed.replace(/\s+table$/i, '').trim()
		
		return transformed
	}
	
	// Build JSON object where keys are full names and values are table numbers
	const nameToTableMap = {}
	
	regularTables.forEach(table => {
		const tableValue = transformTableName(table.name)
		
		table.guests.forEach(guest => {
			if (guest.isGroup && guest.members) {
				guest.members.forEach(member => {
					const name = member.name || ''
					if (name) {
						nameToTableMap[name] = tableValue
					}
				})
			} else {
				const name = guest.name || ''
				if (name) {
					nameToTableMap[name] = tableValue
				}
			}
		})
	})
	
	// Convert to JSON string with pretty formatting
	const jsonString = JSON.stringify(nameToTableMap, null, 2)
	
	// Download JSON file
	const jsonBlob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' })
	const jsonUrl = URL.createObjectURL(jsonBlob)
	const jsonLink = document.createElement('a')
	jsonLink.href = jsonUrl
	jsonLink.download = `wedding-seating-${dateStr}.json`
	jsonLink.click()
	URL.revokeObjectURL(jsonUrl)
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

.header-top {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 15px;
	padding-bottom: 15px;
	border-bottom: 2px solid #f0f0f0;
}

h1 {
	margin: 0;
	color: #333;
	font-size: 24px;
}

.header-meta {
	display: flex;
	align-items: center;
	gap: 20px;
}

.connection-status {
	font-size: 18px;
	padding: 4px 8px;
	border-radius: 4px;
	transition: all 0.3s;
}

.connection-status.connected {
	opacity: 1;
}

.connection-status.disconnected {
	opacity: 1;
	animation: pulse 2s infinite;
}

@keyframes pulse {
	0%, 100% { opacity: 1; }
	50% { opacity: 0.4; }
}

.guest-count-compact {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 6px 12px;
	background: #e3f2fd;
	border: 1px solid #2196F3;
	border-radius: 6px;
	font-size: 13px;
}

.count-item {
	color: #1565c0;
	white-space: nowrap;
}

.count-item strong {
	font-size: 16px;
	color: #1976D2;
}

.count-item strong.count-mismatch {
	color: #f44336;
}

.count-divider {
	color: #90caf9;
	font-weight: 300;
}

.mismatch-badge {
	background: #ffebee;
	color: #c62828;
	padding: 2px 8px;
	border-radius: 4px;
	font-weight: 600;
	font-size: 12px;
	border: 1px solid #ef5350;
}

.age-breakdown {
	display: flex;
	gap: 20px;
	padding: 12px;
	background: #f8f9fa;
	border-radius: 6px;
	margin-bottom: 15px;
	justify-content: space-around;
}

.age-stat {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 8px 16px;
	background: white;
	border-radius: 6px;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	flex: 1;
	justify-content: center;
	flex-wrap: wrap;
}

.age-icon {
	font-size: 20px;
}

.age-label {
	font-size: 13px;
	color: #666;
	font-weight: 500;
}

.age-count {
	font-size: 18px;
	font-weight: 700;
	color: #2196F3;
	margin-left: auto;
}

.price-input-wrapper {
	display: flex;
	align-items: center;
	gap: 2px;
	background: #f5f5f5;
	border: 1px solid #ddd;
	border-radius: 4px;
	padding: 4px 8px;
	margin-left: 8px;
}

.price-prefix {
	font-size: 12px;
	color: #666;
	font-weight: 500;
}

.price-input {
	width: 70px;
	border: none;
	background: transparent;
	font-size: 13px;
	font-weight: 600;
	color: #333;
	outline: none;
	padding: 2px;
}

.price-input::-webkit-inner-spin-button,
.price-input::-webkit-outer-spin-button {
	-webkit-appearance: none;
	margin: 0;
}

.price-input[type=number] {
	-moz-appearance: textfield;
}

.total-price-section {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 16px 20px;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 8px;
	margin-bottom: 15px;
	box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.total-price-label {
	font-size: 16px;
	color: white;
	font-weight: 600;
	text-transform: uppercase;
	letter-spacing: 0.5px;
}

.total-price-amount {
	font-size: 28px;
	font-weight: 800;
	color: white;
	text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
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
