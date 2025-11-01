import { readFileSync, writeFileSync } from 'fs'
import type { Guest, IndividualGuest, GuestGroup } from '../types.js'
import { parsedGuests, type ParsedGuest } from './parsed-guests.js'

/**
 * Transform the flat parsed guest list into the proper guests.json format
 * Groups guests by their groupKey into GuestGroup objects
 */
function transformToGuestFormat(): Guest[] {
	const result: Guest[] = []
	const groupMap: Map<string, ParsedGuest[]> = new Map()
	
	// First pass: separate individuals from those in groups
	parsedGuests.forEach(guest => {
		if (guest.groupKey) {
			// Add to group map
			if (!groupMap.has(guest.groupKey)) {
				groupMap.set(guest.groupKey, [])
			}
			groupMap.get(guest.groupKey)!.push(guest)
		} else {
			// Individual guest - add directly
			const individualGuest: IndividualGuest = {
				name: guest.name,
			}
			if (guest.ageCategory) individualGuest.ageCategory = guest.ageCategory
			if (guest.dietaryRestrictions) individualGuest.dietaryRestrictions = guest.dietaryRestrictions
			if (guest.category) individualGuest.notes = `Category: ${guest.category}`
			
			result.push(individualGuest)
		}
	})
	
	// Second pass: create groups
	groupMap.forEach((members, groupKey) => {
		const guestGroup: GuestGroup = {
			isGroup: true,
			groupName: groupKey,
			members: members.map(m => ({
				name: m.name,
				...(m.ageCategory && { ageCategory: m.ageCategory }),
				...(m.dietaryRestrictions && { dietaryRestrictions: m.dietaryRestrictions }),
			}))
		}
		
		// Add category as notes if all members have the same category
		const categories = members.map(m => m.category).filter(Boolean)
		if (categories.length > 0 && categories.every(c => c === categories[0])) {
			guestGroup.notes = `Category: ${categories[0]}`
		}
		
		result.push(guestGroup)
	})
	
	return result
}

// Transform and create the guests.json structure
const guests = transformToGuestFormat()

const guestsData = {
	guests,
	tables: []
}

// Write to a new file (don't overwrite guests.json yet)
writeFileSync('guests-imported.json', JSON.stringify(guestsData, null, 2))

console.log(`✅ Transformed ${parsedGuests.length} parsed guests into ${guests.length} guest entries!`)
console.log(`   - ${guests.filter(g => !('isGroup' in g && g.isGroup)).length} individual guests`)
console.log(`   - ${guests.filter(g => 'isGroup' in g && g.isGroup).length} groups`)
console.log('📄 Output written to guests-imported.json')
console.log('\n⚠️  Review the file, then manually replace guests.json if it looks good!')

