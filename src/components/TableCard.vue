<template>
	<div :class="['table-card', isGuestPool ? 'guest-pool-card' : '']">
		<div class="table-header">
			<input 
				v-model="tableName" 
				@click.stop
				:disabled="isGuestPool"
				:class="['table-name-input', isGuestPool ? 'guest-pool-title' : '']"
				placeholder="Table name"
			/>
			<span class="seat-count">{{ totalPeopleCount }} {{ isGuestPool ? 'unassigned' : 'seated' }}</span>
			<button v-if="!isGuestPool" class="delete-btn" @click="$emit('remove')">×</button>
		</div>
		<div v-if="isGuestPool && table.guests.length > 0" class="search-container">
			<input 
				v-model="searchQuery"
				type="text"
				class="search-input"
				placeholder="🔍 Search guests..."
				@click.stop
			/>
			<span v-if="searchQuery" class="search-results-count">
				{{ filteredPeopleCount }} of {{ totalPeopleCount }}
			</span>
		</div>
		<div v-if="isGuestPool && table.guests.length === 0" class="empty-message">
			🎉 All guests have been assigned!
		</div>
		<div v-if="isGuestPool && searchQuery && filteredGuests.length === 0" class="empty-message">
			No guests found matching "{{ searchQuery }}"
		</div>
		<div class="table-list-container" :class="{ 'expanded': isExpanded }">
			<draggable 
				:model-value="isGuestPool ? filteredGuests : table.guests"
				@update:model-value="handleUpdate"
				group="guests"
				class="table-list"
				item-key="id"
			>
			<template #item="{ element, index: guestIndex }">
				<GuestItem 
					:guest="element"
					:order="isGuestPool ? null : guestIndex + 1"
					@reorder-members="openReorderModal(element)"
					@break-apart="breakApartGroup(element)"
				/>
			</template>
			</draggable>
		</div>
		<button 
			v-if="table.guests.length > 0"
			class="expand-toggle-btn"
			@click="isExpanded = !isExpanded"
		>
			{{ isExpanded ? '▲ Collapse' : '▼ Expand' }}
		</button>

		<!-- Reorder Members Modal -->
		<ReorderMembersModal
			v-model="showReorderModal"
			:group-name="selectedGuest?.groupName || ''"
			:members="selectedGuest?.members || []"
			@save="handleReorderSave"
		/>
	</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import draggable from 'vuedraggable'
import GuestItem from './GuestItem.vue'
import ReorderMembersModal from './ReorderMembersModal.vue'

const props = defineProps({
	table: {
		type: Object,
		required: true
	},
	isGuestPool: {
		type: Boolean,
		default: false
	}
})

const emit = defineEmits(['remove', 'update:guests', 'update:name'])

const searchQuery = ref('')
const showReorderModal = ref(false)
const selectedGuest = ref(null)
const isExpanded = ref(false)

const tableName = computed({
	get() {
		return props.table.name
	},
	set(value) {
		emit('update:name', value)
	}
})

/**
 * Count total number of people (individuals + group members)
 */
const totalPeopleCount = computed(() => {
	return props.table.guests.reduce((count, guest) => {
		if (guest.isGroup && guest.members) {
			return count + guest.members.length
		}
		return count + 1
	}, 0)
})

/**
 * Count total number of people in filtered results
 */
const filteredPeopleCount = computed(() => {
	return filteredGuests.value.reduce((count, guest) => {
		if (guest.isGroup && guest.members) {
			return count + guest.members.length
		}
		return count + 1
	}, 0)
})

/**
 * Filter guests based on search query
 */
const filteredGuests = computed(() => {
	if (!props.isGuestPool || !searchQuery.value) {
		return props.table.guests
	}
	
	const query = searchQuery.value.toLowerCase()
	
	return props.table.guests.filter(guest => {
		// Search in individual guest name
		if (!guest.isGroup && guest.name.toLowerCase().includes(query)) {
			return true
		}
		
		// Search in group name
		if (guest.isGroup && guest.groupName.toLowerCase().includes(query)) {
			return true
		}
		
		// Search in group member names
		if (guest.isGroup && guest.members) {
			return guest.members.some(member => 
				member.name.toLowerCase().includes(query)
			)
		}
		
		return false
	})
})

/**
 * Handle drag and drop updates
 * When filtering is active, we need to map the filtered list back to the full list
 */
function handleUpdate(updatedList) {
	if (!props.isGuestPool || !searchQuery.value) {
		// No filtering active, pass through directly
		emit('update:guests', updatedList)
		return
	}
	
	// When filtering is active and items are dragged out, update the full list
	// The updatedList contains the filtered items that remain
	const removedItems = filteredGuests.value.filter(
		item => !updatedList.some(updated => updated.id === item.id)
	)
	
	// Update the full list by removing the dragged-out items
	const newFullList = props.table.guests.filter(
		guest => !removedItems.some(removed => removed.id === guest.id)
	)
	
	emit('update:guests', newFullList)
}

/**
 * Open reorder modal for a guest group
 */
function openReorderModal(guest) {
	selectedGuest.value = guest
	showReorderModal.value = true
}

/**
 * Handle saving reordered members
 */
function handleReorderSave(reorderedMembers) {
	if (!selectedGuest.value) return
	
	// Update the guest's members with the new order
	const updatedGuests = props.table.guests.map(guest => {
		if (guest.id === selectedGuest.value.id) {
			return {
				...guest,
				members: reorderedMembers
			}
		}
		return guest
	})
	
	emit('update:guests', updatedGuests)
}

/**
 * Break apart a group into individual guests
 */
function breakApartGroup(guest) {
	if (!guest.isGroup || !guest.members || guest.members.length === 0) {
		return
	}
	
	const groupName = guest.groupName
	const confirmMsg = `Are you sure you want to break apart "${groupName}"?\n\nThis will convert all ${guest.members.length} members into individual guests.`
	
	if (!confirm(confirmMsg)) {
		return
	}
	
	// Find the index of the group in the current table
	const groupIndex = props.table.guests.findIndex(g => g.id === guest.id)
	
	// Create individual guest objects from group members
	const individualGuests = guest.members.map((member, idx) => ({
		id: Date.now() + idx, // Generate unique IDs using timestamp
		name: member.name,
		ageCategory: member.ageCategory || 'adult',
		dietaryRestrictions: member.dietaryRestrictions,
		notes: guest.notes || member.notes,
		isGroup: false
	}))
	
	// Replace the group with individual guests
	const updatedGuests = [...props.table.guests]
	updatedGuests.splice(groupIndex, 1, ...individualGuests)
	
	emit('update:guests', updatedGuests)
}
</script>

<style scoped>
.table-card {
	background: white;
	border-radius: 8px;
	padding: 15px;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	min-height: 200px;
}

.guest-pool-card {
	background: #f0f7ff;
	border: 2px solid #2196F3;
	min-height: 400px;
}

.table-header {
	display: flex;
	align-items: center;
	gap: 10px;
	margin-bottom: 15px;
	padding-bottom: 10px;
	border-bottom: 2px solid #e0e0e0;
}

.guest-pool-card .table-header {
	border-bottom-color: #2196F3;
}

.search-container {
	display: flex;
	align-items: center;
	gap: 10px;
	margin-bottom: 15px;
}

.search-input {
	flex: 1;
	padding: 8px 12px;
	border: 2px solid #2196F3;
	border-radius: 6px;
	font-size: 14px;
	outline: none;
	transition: all 0.2s;
}

.search-input:focus {
	border-color: #1976D2;
	box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1);
}

.search-results-count {
	font-size: 12px;
	color: #666;
	white-space: nowrap;
	background: #e3f2fd;
	padding: 4px 8px;
	border-radius: 4px;
	font-weight: 500;
}

.table-name-input {
	flex: 1;
	padding: 5px 10px;
	border: 1px solid #ddd;
	border-radius: 4px;
	font-size: 16px;
	font-weight: 600;
}

.guest-pool-title {
	background: transparent;
	border: none;
	color: #1976D2;
	font-size: 18px;
	font-weight: 700;
	cursor: default;
}

.empty-message {
	padding: 20px;
	text-align: center;
	color: #4CAF50;
	font-weight: 500;
	background: #e8f5e9;
	border-radius: 6px;
	font-size: 14px;
	margin-bottom: 15px;
}

.seat-count {
	font-size: 12px;
	color: #666;
	white-space: nowrap;
}

.table-list-container {
	max-height: 200px;
	overflow-y: auto;
	overflow-x: hidden;
	transition: max-height 0.3s ease;
	margin-bottom: 10px;
}

.table-list-container.expanded {
	max-height: none;
	overflow-y: visible;
}

.table-list {
	min-height: 150px;
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.expand-toggle-btn {
	width: 100%;
	padding: 8px;
	background: #f5f5f5;
	color: #666;
	border: 1px solid #ddd;
	border-radius: 4px;
	font-size: 12px;
	font-weight: 500;
	cursor: pointer;
	transition: all 0.2s;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 4px;
}

.expand-toggle-btn:hover {
	background: #e0e0e0;
	color: #333;
}

.delete-btn {
	width: 24px;
	height: 24px;
	padding: 0;
	background: #f44336;
	color: white;
	border: none;
	border-radius: 50%;
	font-size: 18px;
	line-height: 1;
	cursor: pointer;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.delete-btn:hover {
	background: #d32f2f;
}
</style>

