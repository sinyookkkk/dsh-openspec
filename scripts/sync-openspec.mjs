#!/usr/bin/env node
/**
 * Regenerate the bundled OpenSpec skills and /opsx-* command prompts from a
 * local OpenSpec checkout. The skill and command bodies are copied verbatim;
 * this plugin only wires them into DeepSeek Harness.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.dirname(HERE)

const SKILLS = [
  ['openspec-propose', 'propose'],
  ['openspec-explore', 'explore'],
  ['openspec-new-change', 'new'],
  ['openspec-continue-change', 'continue'],
  ['openspec-ff-change', 'ff'],
  ['openspec-apply-change', 'apply'],
  ['openspec-update-change', 'update'],
  ['openspec-verify-change', 'verify'],
  ['openspec-sync-specs', 'sync'],
  ['openspec-archive-change', 'archive'],
  ['openspec-bulk-archive-change', 'bulk-archive'],
  ['openspec-onboard', 'onboard'],
]

function argValue(flag) {
  const index = process.argv.indexOf(flag)
  return index >= 0 ? process.argv[index + 1] : undefined
}

const source = argValue('--openspec') ?? process.env.OPENSPEC_REPO
if (!source) {
  console.error('usage: node scripts/sync-openspec.mjs --openspec <path-to-OpenSpec>')
  console.error('   or: OPENSPEC_REPO=<path-to-OpenSpec> node scripts/sync-openspec.mjs')
  process.exit(2)
}

function splitFrontmatter(text) {
  if (!text.startsWith('---')) return { data: {}, body: text }
  const end = text.indexOf('\n---', 3)
  if (end === -1) return { data: {}, body: text }
  const data = {}
  for (const line of text.slice(3, end).split(/\r?\n/)) {
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (match === null) continue
    data[match[1]] = match[2].trim().replace(/^["']|["']$/g, '')
  }
  return { data, body: text.slice(end + 4).replace(/^\s*\n/, '') }
}

const sourceSkills = path.resolve(source, 'skills')
await rm(path.join(ROOT, 'skills'), { recursive: true, force: true })
await rm(path.join(ROOT, 'commands'), { recursive: true, force: true })
await mkdir(path.join(ROOT, 'skills'), { recursive: true })
await mkdir(path.join(ROOT, 'commands'), { recursive: true })

for (const [skillName, commandId] of SKILLS) {
  const original = await readFile(path.join(sourceSkills, skillName, 'SKILL.md'), 'utf8')
  const { data, body } = splitFrontmatter(original)
  if (!data.name || !data.description || body.trim() === '') {
    throw new Error(`invalid OpenSpec skill: ${skillName}`)
  }

  await mkdir(path.join(ROOT, 'skills', skillName), { recursive: true })
  await writeFile(path.join(ROOT, 'skills', skillName, 'SKILL.md'), original, 'utf8')

  const command = `---
name: opsx-${commandId}
description: ${data.description}
---

${body}`
  await writeFile(path.join(ROOT, 'commands', `opsx-${commandId}.md`), command, 'utf8')
}

console.log(`synced ${SKILLS.length} skills and ${SKILLS.length} commands from ${sourceSkills}`)
