/**
 * Type definitions for guests.json
 * 
 * This file documents the expected structure of the guests.json file.
 * Use this as a reference when manually editing guests.json.
 */

/**
 * Age category for a guest
 */
export type AgeCategory = 'adult' | 'teenager' | 'child' | 'baby'

/**
 * An individual guest (not part of a group)
 */
export interface IndividualGuest {
	/** Guest's full name */
	name: string
	/** Age category: adult, teenager, child, or baby */
	ageCategory?: AgeCategory
	/** Optional dietary restrictions or notes */
	dietaryRestrictions?: string
	/** Optional custom notes about the guest */
	notes?: string
	/** Must be undefined or false for individual guests */
	isGroup?: false
}

/**
 * A member within a group (simplified structure)
 */
export interface GroupMember {
	/** Member's full name */
	name: string
	/** Age category: adult, teenager, child, or baby */
	ageCategory?: AgeCategory
	/** Optional dietary restrictions or notes */
	dietaryRestrictions?: string
}

/**
 * A group of guests (e.g., family, couple)
 */
export interface GuestGroup {
	/** Indicates this is a group */
	isGroup: true
	/** Name of the group (e.g., "Smith Family", "Anderson Couple") */
	groupName: string
	/** Array of members in the group with their properties */
	members: GroupMember[]
	/** Optional notes about the entire group */
	notes?: string
}

/**
 * A guest can be either an individual or a group
 */
export type Guest = IndividualGuest | GuestGroup

/**
 * A table with assigned guests
 */
export interface Table {
	/** Name of the table (e.g., "Table 1", "Head Table") */
	name: string
	/** Array of guests assigned to this table */
	guests: Guest[]
}

/**
 * Root structure of guests.json
 */
export interface GuestsData {
	/**
	 * Expected total number of guests (for validation)
	 * Set this to track if any guests are accidentally lost during editing
	 */
	expectedGuestCount?: number
	/** 
	 * Array of unassigned guests/groups
	 * These will appear in the "Unassigned Guests" section
	 */
	guests: Guest[]
	/** 
	 * Array of tables with their assigned guests
	 * Each table can have any number of guests
	 */
	tables: Table[]
}

/**
 * Example guests.json structure:
 * 
 * {
 *   "expectedGuestCount": 263,
 *   "guests": [
 *     { 
 *       "name": "John Smith",
 *       "ageCategory": "adult",
 *       "dietaryRestrictions": "Vegetarian"
 *     },
 *     { 
 *       "name": "Jane Doe",
 *       "ageCategory": "adult"
 *     },
 *     {
 *       "isGroup": true,
 *       "groupName": "Garcia Family",
 *       "members": [
 *         { "name": "Carlos Garcia", "ageCategory": "adult" },
 *         { "name": "Maria Garcia", "ageCategory": "adult" },
 *         { "name": "Sofia Garcia", "ageCategory": "child" },
 *         { "name": "Baby Lucas", "ageCategory": "baby" }
 *       ]
 *     }
 *   ],
 *   "tables": [
 *     {
 *       "name": "Table 1",
 *       "guests": [
 *         { "name": "Alice Johnson", "ageCategory": "teenager" }
 *       ]
 *     }
 *   ]
 * }
 */

