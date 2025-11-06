<template>
	<div :class="['guest-item', guest.isGroup ? 'group' : '']">
		<span v-if="showOrder" class="order-number">{{ order }}</span>
		<div class="guest-content">
			<div class="guest-name-row">
				<span class="guest-name">{{ displayName }}</span>
				<div v-if="guest.isGroup && guest.members" class="group-actions">
					<button 
						v-if="guest.members.length > 1"
						class="reorder-btn"
						@click.stop="$emit('reorder-members')"
						title="Reorder members"
					>
						⇅
					</button>
					<button 
						class="break-apart-btn"
						@click.stop="$emit('break-apart')"
						title="Break apart group"
					>
						💥
					</button>
				</div>
				<span v-if="!guest.isGroup && guest.ageCategory" :class="['age-badge', guest.ageCategory]">
					{{ ageCategoryIcon(guest.ageCategory) }}
				</span>
			</div>
			<div v-if="!guest.isGroup && guest.dietaryRestrictions" class="dietary-info">
				🍽️ {{ guest.dietaryRestrictions }}
			</div>
			<div v-if="guest.isGroup && guest.members" class="group-members">
				<div v-for="(member, idx) in guest.members" :key="idx" class="member-item">
					<span :class="['member-tag', member.ageCategory]">
						{{ formatMemberName(member) }}
					</span>
					<div v-if="member.dietaryRestrictions" class="member-dietary">
						🍽️ {{ member.dietaryRestrictions }}
					</div>
				</div>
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

/**
 * Format member name with properties
 */
function formatMemberName(member) {
	// Handle both old format (string) and new format (object)
	if (typeof member === 'string') {
		return member
	}
	
	let name = member.name
	if (member.ageCategory) {
		name += ` ${ageCategoryIcon(member.ageCategory)}`
	}
	return name
}

/**
 * Get icon/emoji for age category
 */
function ageCategoryIcon(category) {
	const icons = {
		adult: '👤',
		teenager: '🧑',
		child: '🧒',
		baby: '👶'
	}
	return icons[category] || '👤'
}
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

.guest-name-row {
	display: flex;
	align-items: center;
	gap: 8px;
}

.guest-name {
	font-weight: 500;
	color: #333;
	flex: 1;
}

.group-actions {
	display: flex;
	gap: 6px;
	flex-shrink: 0;
}

.reorder-btn {
	background: #2196F3;
	color: white;
	border: none;
	border-radius: 4px;
	padding: 4px 8px;
	font-size: 16px;
	cursor: pointer;
	transition: all 0.2s;
	flex-shrink: 0;
	line-height: 1;
}

.reorder-btn:hover {
	background: #1976D2;
	transform: scale(1.1);
}

.break-apart-btn {
	background: #ff9800;
	color: white;
	border: none;
	border-radius: 4px;
	padding: 4px 8px;
	font-size: 14px;
	cursor: pointer;
	transition: all 0.2s;
	flex-shrink: 0;
	line-height: 1;
}

.break-apart-btn:hover {
	background: #f57c00;
	transform: scale(1.1);
}

.age-badge {
	font-size: 16px;
	padding: 2px 6px;
	border-radius: 4px;
	background: rgba(0, 0, 0, 0.05);
	flex-shrink: 0;
}

.age-badge.adult {
	background: #e3f2fd;
}

.age-badge.teenager {
	background: #f3e5f5;
}

.age-badge.child {
	background: #fff3e0;
}

.age-badge.baby {
	background: #fce4ec;
}

.dietary-info {
	font-size: 11px;
	color: #666;
	font-style: italic;
	padding: 4px 8px;
	background: #fff9c4;
	border-radius: 4px;
	display: inline-block;
	align-self: flex-start;
}

.group-members {
	display: flex;
	flex-direction: column;
	gap: 6px;
	margin-top: 4px;
}

.member-item {
	display: flex;
	flex-direction: column;
	gap: 3px;
}

.member-tag {
	font-size: 11px;
	padding: 2px 8px;
	background: rgba(0, 0, 0, 0.1);
	border-radius: 12px;
	color: #555;
	white-space: nowrap;
	align-self: flex-start;
}

.member-dietary {
	font-size: 10px;
	color: #666;
	font-style: italic;
	padding: 2px 6px;
	background: #fff9c4;
	border-radius: 4px;
	margin-left: 8px;
	align-self: flex-start;
}

.member-tag.adult {
	background: rgba(33, 150, 243, 0.2);
	color: #1565c0;
}

.member-tag.teenager {
	background: rgba(156, 39, 176, 0.2);
	color: #6a1b9a;
}

.member-tag.child {
	background: rgba(255, 152, 0, 0.2);
	color: #e65100;
}

.member-tag.baby {
	background: rgba(233, 30, 99, 0.2);
	color: #880e4f;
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

