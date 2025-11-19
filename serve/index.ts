// serve/index.ts
import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import './db'
import houseRouter from './routes/house.js'
import reservationsRouter from './routes/reservation.ts'  // ← 추가

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(cors())
app.use(express.json())

app.use('/assets', express.static(path.join(__dirname, '../src/assets/img')))
app.get('/api/health', (_req, res) => res.json({ ok: true }))

// ✅ 라우터 등록
app.use('/api', houseRouter)
app.use('/api', reservationsRouter)

const PORT = 3000
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`))
