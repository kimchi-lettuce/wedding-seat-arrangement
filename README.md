# Wedding Seating App - WebSocket Architecture

## 🎉 Features

### Real-Time Two-Way Binding
- **Backend → Frontend**: Edit `guests.json` manually, changes sync automatically
- **Frontend → Backend**: Drag & drop in UI, saves to `guests.json` automatically
- **WebSocket powered**: All clients stay in sync in real-time

### Component Architecture
The app is now split into clean, reusable components:
- `GuestItem.vue` - Individual guest/group display with member tags
- `GuestPool.vue` - Left sidebar with draggable guests
- `TableCard.vue` - Individual table with drag & drop
- `VenueLayout.vue` - Visual venue map with tooltips
- `App.vue` - Main orchestrator with WebSocket connection

### Two Views
1. **📋 Arrangement View** - Drag & drop seating arrangement
2. **🏛️ Venue Layout** - Visual representation with 22 tables positioned to match your venue

## 🚀 Getting Started

### 1. Start the Backend Server
```bash
npm run server
```
This starts the WebSocket server on port 3001. It:
- Serves `guests.json` data
- Watches for file changes
- Broadcasts updates to all connected clients

### 2. Start the Frontend
```bash
npm run dev
```
Frontend runs on port 5173 and connects to the backend via WebSocket.

### 3. Edit and Watch
You can now:
- Edit `guests.json` directly → Changes appear in browser instantly
- Drag & drop in browser → Saves to `guests.json` automatically
- Open multiple browser tabs → All stay in sync

## 📁 Data Structure

### guests.json
```json
{
  "guests": [
    { "name": "John Smith" },
    { 
      "isGroup": true,
      "groupName": "Smith Family",
      "members": ["Tom", "Sarah", "Kids"]
    }
  ],
  "tables": [
    {
      "name": "Table 1",
      "guests": [
        { "name": "John Smith" }
      ]
    }
  ]
}
```

## 🏛️ Venue Layout

The venue layout view shows all 22 tables positioned to match your venue diagram:
- **Circle = Table** with number
- **Hover = Tooltip** showing guests at that table
- **Green circles** indicate tables with guests
- **Dance floor** and **DJ area** shown in center

### Tooltip Shows:
- Table number
- All guests in order
- Group members expanded
- "(No guests assigned)" if empty

## 🔄 WebSocket Flow

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Browser   │◄───────►│   Server    │◄───────►│ guests.json │
│  (Vue App)  │ WebSocket│ (Express)   │ File I/O│   (File)    │
└─────────────┘         └─────────────┘         └─────────────┘
      ▲                       │                        ▲
      │                       │                        │
      └───────────────────────┴────────────────────────┘
           Real-time sync in all directions
```

### Events:
- **`data`**: Server → Client (sends current state)
- **`update`**: Client → Server (sends changes)
- **File change**: Triggers broadcast to all clients

## 📋 Export for Vendor

Click "Export for Vendor" to generate a clean text file:

```
WEDDING SEATING ARRANGEMENT
==================================================

TABLE 1
-------
1. Tom Smith (Smith Family)
2. Sarah Smith (Smith Family)
3. Kids Smith (Smith Family)
4. John Doe

==================================================
SUMMARY
--------------------------------------------------
Total guests: 150
Seated: 120
Unseated: 30
```

## 💡 Workflow

### For Developers
1. Edit `guests.json` to manage guest list
2. Server automatically detects changes
3. All connected browsers update instantly

### For Planners
1. Open browser to arrangement view
2. Drag guests to tables
3. Check venue layout view to visualize
4. Export when ready

## 🎯 Key Improvements

1. **True Two-Way Binding** - Edit file OR use UI, both stay in sync
2. **Component Separation** - Each component has single responsibility
3. **Visual Layout** - See exactly where tables are in venue
4. **Tooltips** - Hover to see who's at each table
5. **Real-time** - Multiple users can work simultaneously
6. **Git-friendly** - `guests.json` tracks all changes

## 🛠️ Tech Stack

- **Frontend**: Vue 3 + vuedraggable
- **Backend**: Express + Socket.IO
- **File Watching**: chokidar
- **Real-time**: WebSocket (Socket.IO)

## 🐛 Troubleshooting

**Backend not connecting?**
- Make sure server is running (`npm run server`)
- Check for 🟢 green status in header
- Look at browser console for errors

**Changes not syncing?**
- Verify `guests.json` is valid JSON
- Check server terminal for errors
- Refresh browser to reconnect

**Venue layout looks wrong?**
- Table positions are hardcoded for your specific venue
- Edit `VenueLayout.vue` to adjust positions
- Numbers correspond to table names (Table 1, Table 2, etc.)

## 📝 Notes

- Server watches `guests.json` for external changes
- WebSocket ensures all clients stay synchronized
- Groups automatically expand in vendor export
- Tooltips show real-time data from current state
