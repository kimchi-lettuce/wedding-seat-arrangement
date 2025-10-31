<template>
	<div :class="['guest-item', guest.isGroup ? 'group' : '']">
		<span v-if="showOrder" class="order-number">{{ order }}</span>
		<div class="guest-content">
			<span class="guest-name">{{ displayName }}</span>
			<div v-if="guest.isGroup && guest.members" class="group-members">
				<span v-for="(member, idx) in guest.members" :key="idx" class="member-tag">
					{{ member }}
				</span>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	guest: {
		type: Object,
		required: true
	},
	order: {
		type: Number,
		default: null
	}
})

const showOrder = computed(() => props.order !== null)

const displayName = computed(() => {
	if (props.guest.isGroup) {
		return `${props.guest.groupName} (${props.guest.members.length})`
	}
	return props.guest.name
})
</script>

<style scoped>
.guest-item {
	background: #f9f9f9;
	border: 2px solid #e0e0e0;
	border-radius: 6px;
	padding: 12px;
	cursor: move;
	display: flex;
	align-items: flex-start;
	gap: 8px;
	transition: all 0.2s;
}

.guest-item:hover {
	background: #f0f0f0;
	border-color: #4CAF50;
}

.guest-item.group {
	background: #e3f2fd;
	border-color: #2196F3;
}

.guest-item.group:hover {
	background: #bbdefb;
}

.guest-content {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 6px;
	min-width: 0;
}

.guest-name {
	font-weight: 500;
	color: #333;
}

.group-members {
	display: flex;
	flex-wrap: wrap;
	gap: 4px;
	margin-top: 4px;
}

.member-tag {
	font-size: 11px;
	padding: 2px 8px;
	background: rgba(0, 0, 0, 0.1);
	border-radius: 12px;
	color: #555;
	white-space: nowrap;
}

.order-number {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 24px;
	height: 24px;
	background: #4CAF50;
	color: white;
	border-radius: 50%;
	font-size: 12px;
	font-weight: bold;
	flex-shrink: 0;
}
</style>

