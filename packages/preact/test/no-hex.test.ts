import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const src = fileURLToPath(new URL('../src', import.meta.url))
const hexColor = /(?<![\w#&])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?![\w])/i

test('src has no hex colors outside color.ts', () => {
  const found = readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((file) => file !== 'color.ts' && statSync(path.join(src, file)).isFile())
    .flatMap((file) =>
      readFileSync(path.join(src, file), 'utf8')
        .split('\n')
        .flatMap((line, index) => (hexColor.test(line) ? [`${path.join('src', file)}:${index + 1}: use a name from color`] : [])),
    )
  assert.deepEqual(found, [])
})
