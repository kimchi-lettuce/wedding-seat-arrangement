<template>
	<div class="guest-pool">
		<h2>Unassigned Guests ({{ unassignedGuests.length }})</h2>
		<div v-if="unassignedGuests.length === 0" class="empty-message">
			🎉 All guests have been assigned to tables!
		</div>
		<div class="pool-list">
			<draggable 
				:model-value="unassignedGuests"
				group="guests"
				:sort="false"
				item-key="id"
			>
				<template #item="{ element }">
					<GuestItem 
						:guest="element" 
						@delete="$emit('remove-guest', element.id)"
					/>
				</template>
			</draggable>
		</div>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import draggable from 'vuedraggable'
import GuestItem from './GuestItem.vue'

const props = defineProps({
	guestPool: {
		type: Array,
		required: true
	},
	tables: {
		type: Array,
		required: true
	}
})

const emit = defineEmits(['remove-guest', 'update:guestPool'])

/**
 * Compute unassigned guests - those not in any table
 */
const unassignedGuests = computed(() => {
	// Get all guest IDs that are assigned to tables
	const assignedIds = new Set()
	props.tables.forEach(table => {
		table.guests.forEach(guest => {
			assignedIds.add(guest.id)
		})
	})
	
	// Filter guest pool to only show unassigned guests
	return props.guestPool.filter(guest => !assignedIds.has(guest.id))
})
</script>

<style scoped>
.guest-pool {
	flex: 0 0 300px;
	background: white;
	padding: 20px;
	border-radius: 8px;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	position: sticky;
	top: 20px;
	max-height: calc(100vh - 40px);
	overflow-y: auto;
}

.guest-pool h2 {
	margin-bottom: 15px;
	color: #333;
	font-size: 18px;
}

.empty-message {
	padding: 20px;
	text-align: center;
	color: #4CAF50;
	font-weight: 500;
	background: #e8f5e9;
	border-radius: 6px;
	font-size: 14px;
}

.pool-list {
	min-height: 100px;
}

.pool-list > div {
	display: flex;
	flex-direction: column;
	gap: 8px;
}
</style>

