# Wedding Seating Arrangement App

A simple drag-and-drop web application for organizing wedding table seating arrangements with auto-save functionality.

## Features

### 🎯 Core Functionality
- **Drag & Drop Interface** - Intuitive drag-and-drop for moving guests between pool and tables
- **Guest Pool** - Central pool of all guests waiting to be seated
- **Multiple Tables** - Create as many tables as you need
- **Seat Ordering** - Each guest gets a numbered position showing their seat order at the table
- **Group Support** - Create family groups (e.g., "Smith Family") that move together
- **Group Member Visibility** - See all members of a group displayed as tags

### 💾 Auto-Save & Persistence
- **Local JSON File** - Select a JSON file that acts as the source of truth
- **Auto-Save** - All changes are automatically saved to your selected file (debounced by 500ms)
- **Git Compatible** - Perfect for tracking changes with version control
- **localStorage Backup** - Also saves to browser localStorage as a fallback

### 📁 File Management
- **Select JSON File** - Choose where your data lives on your file system
- **Export Copy** - Create a timestamped backup copy
- **Import from JSON** - Load data from any previously exported file

## How to Use

### Getting Started

1. **Start the app:**
   ```bash
   npm run dev
   ```

2. **Select a JSON file:**
   - On first load, you'll be prompted to select a JSON file
   - This file will be your source of truth
   - The app will auto-save all changes to this file
   - You can select an existing file or create a new one

### Managing Guests

- **Add Individual Guest:** Click "+ Add Guest" and enter their name
- **Add Group:** Click "+ Add Group", enter group name and member names (comma-separated)
- **View Group Members:** Group members appear as small tags below the group name
- **Drag from Pool:** Drag any guest/group from the left pool to a table
- **Remove Guest:** Click the × button on any guest to remove them

### Managing Tables

- **Add Table:** Click "+ Add Table" to create a new table
- **Rename Table:** Click on the table name and type a new name
- **Remove Table:** Click × in the table header (warns before deleting)
- **Reorder Seats:** Drag guests within a table to change their seating order

### File Operations

- **Auto-Save:** Happens automatically whenever you make a change
- **Change File:** Click "Change File" to select a different JSON file
- **Export Copy:** Creates a timestamped backup download
- **Import:** Load data from any previous export

## Browser Compatibility

The auto-save feature uses the **File System Access API**, which is supported in:
- ✅ Chrome 86+
- ✅ Edge 86+
- ✅ Other Chromium-based browsers

**Note:** Safari and Firefox don't currently support this API, so auto-save won't work. Use Export/Import instead.

## Git Version Control

Since your data is saved to a local JSON file, you can:

```bash
# Initialize git in your project
git init

# Add and commit your seating file
git add wedding-seating.json
git commit -m "Initial seating arrangement"

# Make changes in the app (auto-saves)
# Then commit your changes
git add wedding-seating.json
git commit -m "Moved Smith family to Table 3"

# View history
git log wedding-seating.json
```

## Data Structure

The JSON file contains:
```json
{
  "guestPool": [
    {
      "id": 1,
      "name": "John Smith",
      "isGroup": false
    },
    {
      "id": 2,
      "isGroup": true,
      "groupName": "Anderson Family",
      "members": ["Mike Anderson", "Lisa Anderson", "Tim Anderson"]
    }
  ],
  "tables": [
    {
      "id": 1,
      "name": "Table 1",
      "guests": [...]
    }
  ],
  "nextGuestId": 10,
  "nextTableId": 5,
  "lastModified": "2025-10-31T12:00:00.000Z"
}
```

## Tips

- **Never lose a guest:** Guests in the pool can be dragged multiple times (cloning behavior)
- **Order matters:** The numbered circles show the exact seating order at each table
- **Groups stay together:** When you drag a group, all members move together
- **See members at a glance:** Group member names appear as tags below the group name
- **Backup regularly:** Use "Export Copy" to create timestamped backups
- **Track with git:** Commit your JSON file after major changes to track history

## Troubleshooting

**File not saving?**
- Make sure you're using Chrome or Edge
- Check that you granted file permissions when prompted
- Look for errors in the browser console (F12)

**Lost your changes?**
- Check localStorage: your data is also backed up there
- Use "Export Copy" to save a backup
- Check git history if you've been committing

**Groups not showing members?**
- Make sure you entered member names when creating the group
- Check that members are comma-separated
- The members appear as small tags below the group name

