import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, renameSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { syncBuiltinESMExports } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const pathFor = id => join(tmpdir(), 'amy-figwright-' + id)

export function createGuard(entry) {
  const id = randomUUID()
  const dir = pathFor(id)
  mkdirSync(dir, { mode: 0o700 })
  return {
    args: ['--import', import.meta.url + '?' + id],
    release(pid) {
      // Only a child that has never led can be forced by the adapter.
      try {
        renameSync(join(dir, 'standby'), join(dir, 'stopping'))
        return true
      } catch {
        writeFileSync(join(dir, 'released'), JSON.stringify({ pid, parent: process.pid, entry }), { flag: 'wx' })
        return false
      }
    },
    cleanup() {
      rmSync(dir, { recursive: true, force: true })
    }
  }
}

// Preloaded only in our pinned MCP. A leader may serve other clients over
// HTTP after stdio closes. Claim the idle file before admitting any socket.
function monitor(dir) {
  let state = 'standby', active = 0
  const path = () => join(dir, state)
  writeFileSync(path(), String(process.pid), { flag: 'wx' })
  function heartbeat() {
    const now = new Date()
    try { utimesSync(path(), now, now) }
    catch { writeFileSync(join(dir, 'veto'), '') }
  }
  function transition(next) {
    try {
      renameSync(path(), join(dir, next))
    } catch (error) {
      // Reawakening during the Windows stop check must veto termination.
      if (state === 'standby') throw error
      writeFileSync(join(dir, 'veto'), '')
      return false
    }
    state = next
    return true
  }
  function done() {
    if (!--active) {
      heartbeat()
      transition('idle')
    }
  }

  const create = http.createServer
  http.createServer = (...args) => {
    const server = create(...args)
    server.once('listening', () => {
      if (state === 'standby') transition('idle')
    })
    server.prependListener('connection', socket => {
      if (!active && !transition('busy')) return socket.destroy()
      active++
      socket.once('close', done)
    })
    server.on('request', (_, response) => {
      // An aborted request may outlive its socket. Only finish proves completion.
      active++
      response.once('finish', done)
    })
    return server
  }
  syncBuiltinESMExports()
  setInterval(() => {
    if (existsSync(join(dir, 'released'))) heartbeat()
  }, 2000).unref()
}

const id = new URL(import.meta.url).search.slice(1)
if (/^[0-9a-f-]{36}$/.test(id)) monitor(pathFor(id))
