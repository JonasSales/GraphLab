import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const sources = [
  'src', 'tests', 'scripts', 'docs/screenshots', '.github', '.gitignore', '.nvmrc',
  'public/graphlab.svg', 'public/THIRD-PARTY-NOTICES.txt', 'index.html',
  'package.json', 'package-lock.json', 'tsconfig.json', 'vite.config.ts',
  'vitest.config.ts', 'playwright.config.ts', 'eslint.config.js',
  'README.md', 'SPECIFICATION.md', 'LICENSE', 'LICENSE-CONTENT.md', 'ATTRIBUTIONS.md',
]

function writeNotices() {
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf-8'))
  const runtimePackages = Object.entries(lock.packages).filter(([path, metadata]) =>
    path.startsWith('node_modules/') && !metadata.dev && existsSync(path))
  const notices = ['GraphLab — Licenças e avisos de dependências de execução']
  for (const [path, metadata] of runtimePackages) {
    const licenseFiles = readdirSync(path, { withFileTypes: true }).filter(file =>
      file.isFile() && /^(licen[cs]e|copying|copyright|notice)([-_.].*)?$/i.test(file.name))
    const name = path.split('node_modules/').at(-1)
    notices.push(`${name}@${metadata.version}`)
    for (const { name: filename } of licenseFiles) notices.push(readFileSync(join(path, filename), 'utf-8').trim())
  }
  const staged = resolve(`.graphlab-notices-${process.pid}.txt`)
  writeFileSync(staged, notices.join('\n\n') + '\n')
  renameSync(staged, 'public/THIRD-PARTY-NOTICES.txt')
}

mkdirSync('public', { recursive: true })
writeNotices()
const target = resolve('public/graphlab-fonte.tar.gz')
const temporary = resolve(`.graphlab-fonte-${process.pid}.tar.gz`)
const result = spawnSync('tar', ['-czf', temporary, ...sources.filter(source => existsSync(source))], { stdio: 'inherit' })
if (result.error || result.status !== 0) {
  rmSync(temporary, { force: true })
  throw result.error ?? new Error('Não foi possível empacotar o código-fonte.')
}
renameSync(temporary, target)
