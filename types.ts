/**
 * Type definitions for guests.json
 * 
 * This file documents the expected structure of the guests.json file.
 * Use this as a reference when manually editing guests.json.
 */

/**
 * An individual guest (not part of a group)
 */
export interface IndividualGuest {
	/** Guest's full name */
	name: string
	/** Must be undefined or false for individual guests */
	isGroup?: false
}

/**
 * A group of guests (e.g., family, couple)
 */
export interface GuestGroup {
	/** Indicates this is a group */
	isGroup: true
	/** Name of the group (e.g., "Smith Family", "Anderson Couple") */
	groupName: string
	/** Array of member names in the group */
	members: string[]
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
 *   "guests": [
 *     { "name": "John Smith" },
 *     { "name": "Jane Doe" },
 *     {
 *       "isGroup": true,
 *       "groupName": "Garcia Family",
 *       "members": ["Carlos Garcia", "Maria Garcia", "Sofia Garcia"]
 *     }
 *   ],
 *   "tables": [
 *     {
 *       "name": "Table 1",
 *       "guests": [
 *         { "name": "Alice Johnson" },
 *         {
 *           "isGroup": true,
 *           "groupName": "Smith Family",
 *           "members": ["Tom Smith", "Sarah Smith"]
 *         }
 *       ]
 *     },
 *     {
 *       "name": "Table 2",
 *       "guests": []
 *     }
 *   ]
 * }
 */

