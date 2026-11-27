import test from 'node:test'
import assert from 'node:assert/strict'
import { apply, loadSkills, loadCommands } from '../index.js'

test('bundles 12 OpenSpec workflow skills', () => {
  const skills = loadSkills()
  assert.equal(skills.length, 12)
  assert.ok(skills.every((skill) => skill.name.startsWith('openspec-')))
  assert.ok(skills.every((skill) => skill.description.length > 0))
  assert.ok(skills.every((skill) => skill.content.length > 0))
})

test('bundles 12 /opsx-* commands', () => {
  const commands = loadCommands()
  assert.equal(commands.length, 12)
  assert.ok(commands.every((command) => /^opsx-[a-z][a-z0-9-]*$/.test(command.name)))
  assert.ok(commands.every((command) => command.content.length > 0))
})

test('registers model-invocable skills and commands with an input hint', () => {
  const skills = []
  const commands = []
  apply({
    skills: { register: (skill) => skills.push(skill) },
    commands: { register: (command) => commands.push(command) },
  })

  assert.equal(skills.length, 12)
  assert.ok(skills.every((skill) => skill.invocation.modelInvocable === true))
  assert.ok(skills.every((skill) => skill.invocation.userInvocable === false))

  assert.equal(commands.length, 12)
  assert.ok(commands.every((command) => command.input.hint.length > 0))
  assert.ok(commands.every((command) => typeof command.handler === 'function'))
})
