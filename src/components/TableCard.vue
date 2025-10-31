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
			<span class="seat-count">{{ table.guests.length }} {{ isGuestPool ? 'unassigned' : 'seated' }}</span>
			<button v-if="!isGuestPool" class="delete-btn" @click="$emit('remove')">×</button>
		</div>
		<div v-if="isGuestPool && table.guests.length === 0" class="empty-message">
			🎉 All guests have been assigned!
		</div>
		<draggable 
			:model-value="table.guests"
			@update:model-value="$emit('update:guests', $event)"
			group="guests"
			class="table-list"
			item-key="id"
		>
			<template #item="{ element, index: guestIndex }">
				<GuestItem 
					:guest="element"
					:order="isGuestPool ? null : guestIndex + 1"
				/>
			</template>
		</draggable>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import draggable from 'vuedraggable'
import GuestItem from './GuestItem.vue'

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

const tableName = computed({
	get() {
		return props.table.name
	},
	set(value) {
		emit('update:name', value)
	}
})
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

.table-list {
	min-height: 150px;
	display: flex;
	flex-direction: column;
	gap: 8px;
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

