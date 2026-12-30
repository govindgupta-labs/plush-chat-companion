// Run from the repository root with Node 20+. Executes the trusted local planner.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html = fs.readFileSync('public/storyboard.html', 'utf8')
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1]
const fields = new Map()
let download
class Element {
  children = []
  style = {}
  value = ''
  append(child) { this.children.push(child) }
  replaceChildren() { this.children = [] }
  click() {}
  addEventListener(name, handler) { this[name] = handler }
}
for (const [, id] of html.matchAll(/ id="([^"]+)"/g)) fields.set(id, new Element())
const field = id => fields.get(id)
field('duration').value = '35'
field('styleName').selectedIndex = 0
vm.runInNewContext(source, {
  document: {getElementById: field, createElement: () => new Element()},
  Blob, URL: {createObjectURL(blob) { download = blob; return 'blob:test' }},
  setTimeout() {}
})
async function check() {
  const plans = new Set()
  for (const duration of [30, 35, 40]) {
    for (const [index, cue] of ['wide location', 'silhouette in rim light', 'geometric silhouette'].entries()) {
      for (const ratio of ['4:5', '9:16', '16:9']) {
        field('duration').value = String(duration)
        field('styleName').selectedIndex = index
        field('ratio').value = ratio
        field('subject').value = 'मुंबई <harbour>'
        field('brief').input()
        assert.equal(field('shots').children.length, 5)
        download = undefined
        field('save').onclick()
        const text = await download.text()
        assert(text.includes('मुंबई <harbour>') && text.includes(ratio) && text.includes(cue))
        const times = [...text.matchAll(/00:(\d+) – 00:(\d+)/g)]
        assert.equal(times.length, 5)
        let end = 0
        for (const [, start, stop] of times) {
          assert.equal(Number(start), end)
          assert(Number(stop) > end)
          end = Number(stop)
        }
        assert.equal(end, duration)
        plans.add(text)
      }
    }
  }
  assert.equal(plans.size, 27)
  console.log('PASS 27 distinct storyboard plans, timeline continuity and UTF-8 text exports')
}
check().catch(error => { console.error(error); process.exitCode = 1 })
