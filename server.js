import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { watch } from 'chokidar'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
	cors: {
		origin: "*",  // Allow all origins for localhost development
		methods: ["GET", "POST"],
		credentials: true
	}
})

const GUESTS_FILE = join(__dirname, 'guests.json')

// Enable CORS for all routes - permissive for localhost
app.use(cors({
	origin: "*",
	credentials: true
}))
app.use(express.json())

/**
 * Read guests.json
 */
function readGuestsFile() {
	try {
		if (!existsSync(GUESTS_FILE)) {
			// Create default file if it doesn't exist
			const defaultData = {
				guests: [],
				tables: []
			}
			writeFileSync(GUESTS_FILE, JSON.stringify(defaultData, null, 2))
			return defaultData
		}
		const data = readFileSync(GUESTS_FILE, 'utf-8')
		return JSON.parse(data)
	} catch (error) {
		console.error('Error reading guests.json:', error)
		// Return null instead of empty data to signal parsing error
		return null
	}
}

/**
 * Write guests.json
 */
function writeGuestsFile(data) {
	try {
		writeFileSync(GUESTS_FILE, JSON.stringify(data, null, 2))
		return true
	} catch (error) {
		console.error('Error writing guests.json:', error)
		return false
	}
}

// REST endpoints
app.get('/api/guests', (req, res) => {
	const data = readGuestsFile()
	if (data === null) {
		return res.status(500).json({ error: 'Failed to read guests.json - file may be corrupted' })
	}
	res.json(data)
})

app.post('/api/guests', (req, res) => {
	const success = writeGuestsFile(req.body)
	if (success) {
		res.json({ success: true })
	} else {
		res.status(500).json({ success: false, error: 'Failed to write file' })
	}
})

// WebSocket connection
io.on('connection', (socket) => {
	console.log('Client connected:', socket.id)

	// Send initial data
	const initialData = readGuestsFile()
	if (initialData !== null) {
		socket.emit('data', initialData)
	} else {
		console.error('Cannot send data to client - guests.json has parsing errors')
		socket.emit('error', { message: 'Failed to load guests.json - file may be corrupted' })
	}

	// Handle updates from client
	socket.on('update', (data) => {
		console.log('Received update from client')
		const success = writeGuestsFile(data)
		if (success) {
			// Broadcast to all other clients
			socket.broadcast.emit('data', data)
		}
	})

	socket.on('disconnect', () => {
		console.log('Client disconnected:', socket.id)
	})
})

// Watch guests.json for external changes
const watcher = watch(GUESTS_FILE, {
	persistent: true,
	ignoreInitial: true
})

watcher.on('change', () => {
	console.log('guests.json changed externally')
	const data = readGuestsFile()
	// Only broadcast if data is valid
	if (data !== null) {
		io.emit('data', data)
	} else {
		console.error('File change detected but guests.json has parsing errors - not broadcasting')
	}
})

const PORT = 3001

httpServer.listen(PORT, () => {
	console.log(`🚀 Server running on http://localhost:${PORT}`)
	console.log(`📄 Watching ${GUESTS_FILE}`)
})

