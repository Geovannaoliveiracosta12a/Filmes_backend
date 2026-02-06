import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import fs from 'fs/promises'
import path from 'path'
import crypto from 'crypto'

const app = express()

app.use(cors())
app.use(express.json())

const filePath = path.resolve(process.cwd(), process.env.DATA_FILE || 'data/movies.json')

await fs.access(filePath).catch(async () => {
  await fs.mkdir(path.dirname(filePath), { recursive: true })
  await fs.writeFile(filePath, '[]', 'utf8')
})

const parseJson = content => {
  const clean = content.replace(/^\uFEFF/, '')
  return JSON.parse(clean)
}

app.get('/', async (req, res) => {
  const content = await fs.readFile(filePath, 'utf8').catch(() => null)
  if (!content) {
    return res.status(500).json({ message: 'erro ao carregar filmes' })
  }
  const movies = parseJson(content)
  return res.status(200).json({ message: 'lista de filmes', movies })
})

app.post('/movies', async (req, res) => {
  const movie = req.body
  if (!movie || Object.keys(movie).length === 0) {
    return res.status(400).json({ message: 'filme invalido' })
  }
  const content = await fs.readFile(filePath, 'utf8').catch(() => null)
  if (!content) {
    return res.status(500).json({ message: 'erro ao cadastrar filme' })
  }
  const movies = parseJson(content)
  const created = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...movie
  }
  movies.push(created)
  await fs.writeFile(filePath, JSON.stringify(movies, null, 2), 'utf8')
  return res.status(201).json({ message: 'filme cadastrado com sucesso', movie: created })
})

const port = Number(process.env.PORT || 3000)

app.listen(port, () => {
  console.log(`api running on port ${port}`)
})
