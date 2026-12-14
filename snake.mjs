import { writeFileSync } from 'node:fs'

const response = await fetch('https://github.com/users/thanmaybd-maker/contributions')
if (!response.ok) throw Error(response.status)
const html = await response.text()
const days = new Map()
for (const [tag] of html.matchAll(/<td\b[^>]*data-date=[^>]*>/g)) {
  const [, row, col] = tag.match(/contribution-day-component-(\d)-(\d+)/) ?? []
  const level = tag.match(/data-level="([0-4])"/)?.[1]
  if (level && row) days.set(col + ',' + row, Number(level))
}
if (days.size < 360) throw Error('Incomplete calendar')
const cols = 1 + Math.max(...Array.from(days.keys(), k => +k.split(',')[0]))
const colors = ['#363254','#59488e','#916ac1','#df8fa1','#ffbf78']
const path = []
let grid = ''
const tick = 0.061
const duration = ((cols * 7 + 27) * tick).toFixed(3)
for (let x = 0; x < cols; x++) {
  for (let j = 0; j < 7; j++) {
    const y = x % 2 ? 6-j : j
    const level = days.get(x + ',' + y)
    const u = 26 + x*16, v = 19 + y*16
    const when = ((cols*7 - 1 - path.length + 10)*tick/duration).toFixed(5)
    path.push(u + ',' + v)
    if (level === undefined) continue
    grid += `<rect x="${u-6}" y="${v-6}" width="12" height="12" rx="3" fill="${colors[level]}">`
    if (level) grid += `<animate attributeName="fill" values="${colors[level]};#fff4cc;#363254;${colors[level]}" keyTimes="0;${when};${(+when+.005).toFixed(5)};0.985" calcMode="discrete" dur="${duration}s" repeatCount="indefinite"/>`
    grid += '</rect>\n'
  }
}
// Equal length steps keep each bite in time with the calendar.
const lastY = cols % 2 ? 115 : 19
const route = 'M' + (26+(cols+9)*16) + ',' + lastY + ' L' + path.reverse().join(' ') + ' -262,19'
let snake = ''
for (let i=9; i>=0; i--) {
  const size = 7 - Math.floor(i/2)
  const fill = i===0 ? '#e0edff' : i===1 ? '#ff9664' : i<6 ? '#86f7e4' : '#47aeb0'
  snake += `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${i*tick}s" fill="freeze"/><animateMotion path="${route}" dur="${duration}s" begin="${i*tick}s" rotate="auto" repeatCount="indefinite"/>
<rect width="${size*2}" height="${size*2}" x="-${size}" y="-${size}" rx="3" fill="${fill}"/>
${i ? '' : '<rect x="-4" y="-5" width="10" height="10" rx="2" fill="#15233d"/><path stroke="#86f7e4" stroke-width="3" d="M0 -2h3M0 2h3"/><path stroke="#ff9664" stroke-width="2" d="M7 0h4l2 -2m-2 2 2 2"/>'}
</g>`
}
writeFileSync('assets/snake.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols*16+36} 134">
<title>Thanmay’s public contributions</title>
<rect width="100%" height="100%" rx="14" fill="#1b1832"/>
${grid}${snake}</svg>`)
