<template>
	<div v-if="modelValue" class="modal-overlay" @click="close">
		<div class="modal-content" @click.stop>
			<div class="modal-header">
				<h2>Reorder Members</h2>
				<button class="close-btn" @click="close">×</button>
			</div>
			<div class="modal-body">
				<p class="instruction">Drag and drop to reorder members in {{ groupName }}</p>
				<draggable 
					v-model="localMembers"
					item-key="id"
					class="members-list"
					handle=".drag-handle"
				>
					<template #item="{ element, index }">
						<div class="member-row">
							<span class="drag-handle">☰</span>
							<span class="member-number">{{ index + 1 }}</span>
							<div class="member-info">
								<span class="member-name">{{ element.name }}</span>
								<span v-if="element.ageCategory" :class="['age-badge', element.ageCategory]">
									{{ ageCategoryIcon(element.ageCategory) }}
								</span>
								<span v-if="element.dietaryRestrictions" class="dietary-tag">
									🍽️ {{ element.dietaryRestrictions }}
								</span>
							</div>
						</div>
					</template>
				</draggable>
			</div>
			<div class="modal-footer">
				<button class="cancel-btn" @click="close">Cancel</button>
				<button class="save-btn" @click="save">Save Order</button>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, watch } from 'vue'
import draggable from 'vuedraggable'

const props = defineProps({
	modelValue: {
		type: Boolean,
		required: true
	},
	groupName: {
		type: String,
		required: true
	},
	members: {
		type: Array,
		required: true
	}
})

const emit = defineEmits(['update:modelValue', 'save'])

const localMembers = ref([])

/**
 * Initialize local members with IDs for tracking
 */
watch(() => props.members, (newMembers) => {
	if (newMembers) {
		localMembers.value = newMembers.map((member, idx) => ({
			...member,
			id: idx
		}))
	}
}, { immediate: true })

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

/**
 * Close modal
 */
function close() {
	emit('update:modelValue', false)
}

/**
 * Save reordered members
 */
function save() {
	// Strip the temporary IDs before emitting
	const reorderedMembers = localMembers.value.map(({ id, ...member }) => member)
	emit('save', reorderedMembers)
	close()
}
</script>

<style scoped>
.modal-overlay {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 1000;
	padding: 20px;
}

.modal-content {
	background: white;
	border-radius: 12px;
	box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
	max-width: 600px;
	width: 100%;
	max-height: 80vh;
	display: flex;
	flex-direction: column;
}

.modal-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 20px;
	border-bottom: 2px solid #e0e0e0;
}

.modal-header h2 {
	margin: 0;
	color: #333;
	font-size: 20px;
}

.close-btn {
	background: none;
	border: none;
	font-size: 28px;
	color: #666;
	cursor: pointer;
	padding: 0;
	width: 32px;
	height: 32px;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 4px;
	transition: all 0.2s;
}

.close-btn:hover {
	background: #f0f0f0;
	color: #333;
}

.modal-body {
	padding: 20px;
	overflow-y: auto;
	flex: 1;
}

.instruction {
	margin: 0 0 20px 0;
	color: #666;
	font-size: 14px;
	text-align: center;
	padding: 12px;
	background: #e3f2fd;
	border-radius: 6px;
}

.members-list {
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.member-row {
	background: #f9f9f9;
	border: 2px solid #e0e0e0;
	border-radius: 6px;
	padding: 12px;
	display: flex;
	align-items: center;
	gap: 12px;
	cursor: move;
	transition: all 0.2s;
}

.member-row:hover {
	background: #f0f0f0;
	border-color: #2196F3;
}

.drag-handle {
	cursor: grab;
	color: #999;
	font-size: 18px;
	user-select: none;
	flex-shrink: 0;
}

.drag-handle:active {
	cursor: grabbing;
}

.member-number {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
	background: #2196F3;
	color: white;
	border-radius: 50%;
	font-size: 13px;
	font-weight: bold;
	flex-shrink: 0;
}

.member-info {
	flex: 1;
	display: flex;
	align-items: center;
	gap: 8px;
	flex-wrap: wrap;
}

.member-name {
	font-weight: 500;
	color: #333;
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

.dietary-tag {
	font-size: 11px;
	color: #666;
	font-style: italic;
	padding: 4px 8px;
	background: #fff9c4;
	border-radius: 4px;
	white-space: nowrap;
}

.modal-footer {
	display: flex;
	justify-content: flex-end;
	gap: 10px;
	padding: 20px;
	border-top: 2px solid #e0e0e0;
}

.cancel-btn {
	padding: 10px 20px;
	background: #f5f5f5;
	color: #666;
	border: none;
	border-radius: 6px;
	cursor: pointer;
	font-size: 14px;
	font-weight: 500;
	transition: background 0.2s;
}

.cancel-btn:hover {
	background: #e0e0e0;
}

.save-btn {
	padding: 10px 20px;
	background: #4CAF50;
	color: white;
	border: none;
	border-radius: 6px;
	cursor: pointer;
	font-size: 14px;
	font-weight: 500;
	transition: background 0.2s;
}

.save-btn:hover {
	background: #45a049;
}

/**
 * Dragging styles
 */
.sortable-ghost {
	opacity: 0.5;
	background: #c8e6c9;
}

.sortable-drag {
	opacity: 0.8;
}
</style>

