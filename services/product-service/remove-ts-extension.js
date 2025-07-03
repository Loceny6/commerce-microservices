const fs = require('fs')
const path = require('path')

const baseDir = path.resolve(__dirname, './tests') // <-- adapte si besoin

function processFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8')
  const modified = content.replace(/(?<=import\s.+?)(\.ts)(?=['"])/g, '')

  if (modified !== content) {
    fs.writeFileSync(filePath, modified)
    console.log(`✅ Mis à jour : ${filePath}`)
  }
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      walk(fullPath)
    } else if (entry.isFile() && fullPath.endsWith('.ts')) {
      processFile(fullPath)
    }
  }
}

walk(baseDir)
