import { readFileSync, writeFileSync } from 'fs'

/**
 * Parse the guest list from my-list.txt
 */

interface ParsedGuest {
	name: string
	category?: string
	ageCategory: 'adult' | 'teenager' | 'child' | 'baby'
	groupKey?: string
	dietaryRestrictions?: string
}

/**
 * Extract category from tags (everything except Ceremony and Reception)
 */
function extractCategory(tags: string): string | undefined {
	if (!tags || !tags.trim()) return undefined
	
	// Split by comma and filter out Ceremony and Reception
	const parts = tags.split(',').map(p => p.trim())
	const filtered = parts.filter(part => {
		const lower = part.toLowerCase()
		return !lower.includes('ceremony') && !lower.includes('reception')
	})
	
	if (filtered.length === 0) return undefined
	
	// Clean up the category - remove emoji/special characters, extract text
	let category = filtered[0]
	
	// Remove common emoji patterns and extract readable text
	// Match text like "High School", "Stella", "uni", "kinzey", "Kids", etc.
	const textMatch = category.match(/[\w\s]+/gi)
	if (textMatch && textMatch.length > 0) {
		// Find the longest text segment (likely the category)
		const longestText = textMatch.reduce((a, b) => a.length > b.length ? a : b).trim()
		if (longestText) {
			category = longestText
		}
	}
	
	return category || undefined
}

/**
 * Extract age category from tags
 */
function extractAgeCategory(tags: string): 'adult' | 'teenager' | 'child' | 'baby' {
	if (!tags) return 'adult'
	
	const lower = tags.toLowerCase()
	if (lower.includes('baby')) return 'baby'
	if (lower.includes('teenager') || lower.includes('teen')) return 'teenager'
	if (lower.includes('kids') || lower.includes('kid')) return 'child'
	
	return 'adult'
}

/**
 * Check if group identifier is a person-invitee ID
 */
function isPersonInviteeId(groupId: string): boolean {
	return groupId.startsWith('person-invitee-') || groupId.includes('76ab166d-1607-4197-b6e3-eac967439e7c')
}

/**
 * Parse the list file
 */
function parseList(): ParsedGuest[] {
	const fileContent = readFileSync('my-list.txt', 'utf-8')
	const lines = fileContent.split('\n').filter(line => line.trim())
	
	// Skip header row
	const dataLines = lines.slice(1)
	
	// First pass: parse all rows and collect group mappings
	const rawData: Array<{
		firstName: string
		lastName: string
		tags: string
		groupId: string
		dietary: string
		index: number
	}> = []
	
	const groupIdToFirstNames: Map<string, string[]> = new Map()
	
	dataLines.forEach((line, index) => {
		const columns = line.split('\t')
		if (columns.length < 4) return
		
		const firstName = columns[0].trim()
		const lastName = columns[1].trim()
		const tags = columns[2].trim()
		const groupId = columns[3]?.trim() || ''
		const dietary = columns[4]?.trim() || ''
		
		rawData.push({ firstName, lastName, tags, groupId, dietary, index })
		
		// Collect first names for person-invitee IDs
		if (groupId && isPersonInviteeId(groupId)) {
			if (!groupIdToFirstNames.has(groupId)) {
				groupIdToFirstNames.set(groupId, [])
			}
			groupIdToFirstNames.get(groupId)!.push(firstName)
		}
	})
	
	// Generate group keys for person-invitee IDs
	const groupIdToGroupKey: Map<string, string> = new Map()
	groupIdToFirstNames.forEach((firstNames, groupId) => {
		const groupKey = firstNames.join('+')
		groupIdToGroupKey.set(groupId, groupKey)
	})
	
	// Second pass: create ParsedGuest objects
	const parsed: ParsedGuest[] = rawData.map(({ firstName, lastName, tags, groupId, dietary }) => {
		const category = extractCategory(tags)
		const ageCategory = extractAgeCategory(tags)
		
		// Determine groupKey
		let groupKey: string | undefined = undefined
		if (groupId) {
			if (isPersonInviteeId(groupId)) {
				// Use the generated group key
				groupKey = groupIdToGroupKey.get(groupId)
			} else {
				// Use the group name as-is
				groupKey = groupId
			}
		}
		
		const guest: ParsedGuest = {
			name: `${firstName} ${lastName}`,
			ageCategory,
		}
		
		if (category) guest.category = category
		if (groupKey) guest.groupKey = groupKey
		if (dietary) guest.dietaryRestrictions = dietary
		
		return guest
	})
	
	return parsed
}

// Parse and output
const parsed = parseList()

// Generate TypeScript array output
function formatGuest(guest: ParsedGuest): string {
	const parts: string[] = []
	parts.push(`{ name: '${guest.name}'`)
	if (guest.category) parts.push(`category: '${guest.category}'`)
	parts.push(`ageCategory: '${guest.ageCategory}'`)
	if (guest.groupKey) parts.push(`groupKey: '${guest.groupKey}'`)
	if (guest.dietaryRestrictions) parts.push(`dietaryRestrictions: '${guest.dietaryRestrictions.replace(/'/g, "\\'")}'`)
	parts.push('}')
	return parts.join(', ')
}

const output = `export const parsedGuests: ParsedGuest[] = [\n  ${parsed.map(formatGuest).join(',\n  ')}\n]\n\ninterface ParsedGuest {\n  name: string\n  category?: string\n  ageCategory: 'adult' | 'teenager' | 'child' | 'baby'\n  groupKey?: string\n  dietaryRestrictions?: string\n}\n`

writeFileSync('parsed-guests.ts', output)
console.log(`✅ Parsed ${parsed.length} guests!`)
console.log('📄 Output written to parsed-guests.ts')

