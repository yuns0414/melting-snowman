import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit, ThemeSetArgs } from 'claude-code'

import type { Weekly } from '../types'
import { makeColors } from './make-colors.js'

// 주간(seven_day) 사용률을 담는 값. 바뀌면 배경이 다시 그려진다.
const weekly = atom({ plugin: 'melting-snowman', key: 'weekly' } as const, null)

// 겨울밤 색: 남색 하늘, 금빛 강조, 크리스마스 레드와 그린.
const { theme, problems } = makeColors({
  label: 'Melting snowman',
  only: 'dark',
  roles: { accent: '#e3b341', danger: '#e0524a', success: '#4fb06d', warning: '#e8913a', pro: '#a58be0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0c1426',
        'surface-1': '#121c31',
        'surface-2': '#17223a',
        'surface-3': '#1c2842',
        'text-primary': '#eef3fb',
        'text-secondary': '#c6d0e2',
        'text-muted': '#9eabc4',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'winter-night', glass: { blur: 14, tint: '#0b1428', opacity: 0.55 } },
}

// ---------- 장면 ----------

// 매번 같은 결과를 내는 의사 난수, 눈송이와 별 자리를 고정한다.
function seeded(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const r1 = (n: number) => Math.round(n * 10) / 10

function stars(): string {
  const rnd = seeded(7)
  let out = ''
  for (let i = 0; i < 70; i++) {
    const x = r1(rnd() * 1600)
    const y = r1(rnd() * 520)
    const r = r1(0.6 + rnd() * 1.5)
    const cls = i % 3 === 0 ? ' class="tw"' : ''
    const delay = i % 3 === 0 ? ` style="animation-delay:-${r1(rnd() * 6)}s"` : ''
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff"${cls}${delay}/>`
  }
  return out
}

function flakes(): string {
  const rnd = seeded(42)
  let out = ''
  for (let i = 0; i < 90; i++) {
    const x = r1(rnd() * 1600)
    const y = r1(rnd() * 1000)
    const r = r1(1.2 + rnd() * 3.2)
    const dur = r1(14 + rnd() * 16)
    const delay = r1(rnd() * dur)
    const op = r1(0.45 + rnd() * 0.5)
    out += `<circle class="fl s${i % 3}" cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="${op}" style="animation-duration:${dur}s;animation-delay:-${delay}s"/>`
  }
  return out
}

function tree(x: number, base: number, size: number, seed: number): string {
  const rnd = seeded(seed)
  const w = size * 0.55
  let out = `<rect x="${x - size * 0.05}" y="${base - size * 0.12}" width="${size * 0.1}" height="${size * 0.14}" fill="#3b2416"/>`
  const tiers = 4
  for (let t = 0; t < tiers; t++) {
    const top = base - size * 0.1 - size * (0.25 + t * 0.22)
    const bot = base - size * 0.1 - size * t * 0.2
    const half = w * (1 - t * 0.2)
    out += `<path d="M${x} ${r1(top)}L${r1(x + half)} ${r1(bot)}L${r1(x - half)} ${r1(bot)}Z" fill="#1d5235"/>`
    out += `<path d="M${r1(x - half)} ${r1(bot)}Q${x} ${r1(bot - size * 0.06)} ${r1(x + half)} ${r1(bot)}Z" fill="#e6eef8" opacity="0.85"/>`
  }
  // 전구
  const colors = ['#ff5a4e', '#ffd34e', '#5ad1ff', '#7dff8a']
  for (let i = 0; i < 12; i++) {
    const t = rnd()
    const yy = base - size * 0.15 - t * size * 0.75
    const span = w * (1 - (t * 0.8)) * 0.8
    const xx = x + (rnd() * 2 - 1) * span
    out += `<circle class="bl" cx="${r1(xx)}" cy="${r1(yy)}" r="${r1(size * 0.018)}" fill="${colors[i % 4]}" style="animation-delay:-${r1(rnd() * 4)}s"/>`
  }
  // 별
  const top = base - size * 0.1 - size * (0.25 + 3 * 0.22)
  out += `<path d="M${x} ${r1(top - 14)}l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="#ffd34e" class="st"/>`
  return out
}

// p: 0(멀쩡) ~ 1(다 녹음)
function snowman(p: number, label: string): string {
  const g = 900 // 땅 높이
  const cx = 1300
  let out = ''

  // 웅덩이
  const prx = r1(40 + 170 * p)
  const pry = r1(6 + 16 * p)
  out += `<ellipse cx="${cx}" cy="${g + 4}" rx="${prx}" ry="${pry}" fill="#8fc4ef" opacity="${r1(0.25 + 0.35 * p)}"/>`
  out += `<ellipse cx="${cx - prx * 0.3}" cy="${g + 1}" rx="${r1(prx * 0.35)}" ry="${r1(pry * 0.3)}" fill="#ffffff" opacity="0.25"/>`

  if (p >= 0.92) {
    // 다 녹았다: 모자, 당근, 숯, 목도리만 남는다
    out += `<ellipse cx="${cx}" cy="${g - 4}" rx="${r1(60 * (1 - p) + 22)}" ry="${r1(14 * (1 - p) + 5)}" fill="#eef4fb"/>`
    out += `<g transform="translate(${cx + 40} ${g - 6}) rotate(-18)"><rect x="-22" y="-34" width="44" height="34" fill="#1b1b22"/><rect x="-34" y="-4" width="68" height="8" fill="#1b1b22"/><rect x="-22" y="-14" width="44" height="7" fill="#c8302a"/></g>`
    out += `<path d="M${cx - 70} ${g - 3}l42 -6 -42 10z" fill="#f08a24"/>`
    out += `<path d="M${cx - 30} ${g + 2}q30 10 70 -2" stroke="#c8302a" stroke-width="9" fill="none" stroke-linecap="round"/>`
    out += `<circle cx="${cx - 95}" cy="${g + 2}" r="4" fill="#222"/><circle cx="${cx + 95}" cy="${g + 6}" r="4" fill="#222"/>`
  } else {
    const squish = 1 - 0.62 * p
    const b = { rx: 78 * (1 + 0.3 * p), ry: 72 * squish }
    const m = { rx: 56 * (1 + 0.2 * p), ry: 52 * squish }
    const hr = 38 * (1 - 0.4 * p)
    const by = g - b.ry
    const my = by - b.ry - m.ry + 12 + 4 * p
    const hy = my - m.ry - hr + 8
    const tilt = r1(p * 9)

    out += `<g transform="rotate(${tilt} ${cx} ${g})">`
    // 그림자 쪽 음영 포함 몸통
    out += `<ellipse cx="${cx}" cy="${r1(by)}" rx="${r1(b.rx)}" ry="${r1(b.ry)}" fill="#f4f8fd"/>`
    out += `<ellipse cx="${cx + 18}" cy="${r1(by + 6)}" rx="${r1(b.rx * 0.75)}" ry="${r1(b.ry * 0.8)}" fill="#d6e3f2" opacity="0.6"/>`
    out += `<ellipse cx="${cx}" cy="${r1(my)}" rx="${r1(m.rx)}" ry="${r1(m.ry)}" fill="#f4f8fd"/>`
    out += `<ellipse cx="${cx + 12}" cy="${r1(my + 4)}" rx="${r1(m.rx * 0.7)}" ry="${r1(m.ry * 0.75)}" fill="#d6e3f2" opacity="0.6"/>`
    // 팔(나뭇가지), 녹을수록 처진다
    const droop = r1(-30 + 70 * p)
    out += `<path d="M${r1(cx - m.rx + 6)} ${r1(my)}l-62 ${droop}m24 ${r1(-droop * 0.4)}l-16 -14" stroke="#5a3a22" stroke-width="5" fill="none" stroke-linecap="round"/>`
    out += `<path d="M${r1(cx + m.rx - 6)} ${r1(my)}l62 ${droop}m-24 ${r1(-droop * 0.4)}l16 -14" stroke="#5a3a22" stroke-width="5" fill="none" stroke-linecap="round"/>`
    // 단추
    for (let i = 0; i < 3; i++) {
      out += `<circle cx="${cx}" cy="${r1(my - m.ry * 0.45 + i * m.ry * 0.45)}" r="${r1(5 * (1 - 0.3 * p))}" fill="#222"/>`
    }
    // 머리
    out += `<circle cx="${cx}" cy="${r1(hy)}" r="${r1(hr)}" fill="#f4f8fd"/>`
    // 목도리
    out += `<path d="M${r1(cx - hr - 4)} ${r1(hy + hr - 6)}q${r1(hr + 4)} 14 ${r1(2 * hr + 8)} 0" stroke="#c8302a" stroke-width="12" fill="none" stroke-linecap="round"/>`
    out += `<rect x="${r1(cx + hr * 0.3)}" y="${r1(hy + hr - 2)}" width="12" height="${r1(34 - 10 * p)}" rx="4" fill="#a8241f"/>`
    // 눈, 당근, 입
    out += `<circle cx="${r1(cx - hr * 0.35)}" cy="${r1(hy - hr * 0.2 + p * 6)}" r="4.5" fill="#1b1b22"/>`
    out += `<circle cx="${r1(cx + hr * 0.35)}" cy="${r1(hy - hr * 0.2 + p * 6)}" r="4.5" fill="#1b1b22"/>`
    out += `<path d="M${cx} ${r1(hy + 2)}l${r1(34 - 8 * p)} ${r1(5 + 18 * p)}-34 2z" fill="#f08a24"/>`
    const smile = r1(8 - 14 * p) // 녹을수록 시무룩
    out += `<path d="M${r1(cx - hr * 0.4)} ${r1(hy + hr * 0.45)}q${r1(hr * 0.4)} ${smile} ${r1(hr * 0.8)} 0" stroke="#1b1b22" stroke-width="3" fill="none" stroke-linecap="round"/>`
    // 모자, 녹을수록 기운다
    const hatTilt = r1(-8 + 30 * p)
    out += `<g transform="translate(${cx} ${r1(hy - hr + 6)}) rotate(${hatTilt})"><rect x="-26" y="-44" width="52" height="44" fill="#1b1b22"/><rect x="-40" y="-4" width="80" height="9" rx="2" fill="#1b1b22"/><rect x="-26" y="-16" width="52" height="8" fill="#c8302a"/><circle cx="16" cy="-12" r="5" fill="#2f8f4e"/></g>`
    out += `</g>`

    // 녹은 물방울
    if (p > 0.05) {
      for (let i = 0; i < 3; i++) {
        const dx = r1(cx - b.rx * 0.6 + i * b.rx * 0.6)
        out += `<ellipse class="dr" cx="${dx}" cy="${r1(by + b.ry * 0.5)}" rx="3" ry="5" fill="#9fd0f5" style="animation-delay:-${i * 1.1}s"/>`
      }
    }
  }

  out += `<text x="${cx}" y="${g + 62}" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="600" fill="#2b3f6e" opacity="0.9">${label}</text>`
  return out
}

function scene(w: Weekly | null): string {
  const p = w === null ? 0 : Math.max(0, Math.min(1, w.percent / 100))
  const label =
    w === null ? '주간 사용량 정보 없음' : `주간 사용량 ${Math.round(w.percent)}%  ·  눈사람 ${Math.max(0, 100 - Math.round(w.percent))}% 남음`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice">
<style>
.tw{animation:tw 5s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:1}50%{opacity:0.3}}
.fl{animation-name:fall;animation-timing-function:linear;animation-iteration-count:infinite}
.s1{animation-name:fall1}
.s2{animation-name:fall2}
@keyframes fall{0%{transform:translate(0px,-1000px)}50%{transform:translate(18px,-500px)}100%{transform:translate(0px,0px)}}
@keyframes fall1{0%{transform:translate(0px,-1000px)}50%{transform:translate(-22px,-500px)}100%{transform:translate(0px,0px)}}
@keyframes fall2{0%{transform:translate(0px,-1000px)}50%{transform:translate(10px,-500px)}100%{transform:translate(0px,0px)}}
.bl{animation:bl 3.6s ease-in-out infinite}
@keyframes bl{0%,100%{opacity:1}50%{opacity:0.35}}
.st{animation:st 6s ease-in-out infinite}
@keyframes st{0%,100%{opacity:1}50%{opacity:0.7}}
.dr{animation:dr 3.3s ease-in infinite}
@keyframes dr{0%{transform:translate(0px,0px);opacity:0}20%{opacity:0.9}100%{transform:translate(0px,60px);opacity:0}}
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a1a"/><stop offset="0.6" stop-color="#13234a"/><stop offset="1" stop-color="#2b3f6e"/></linearGradient>
<radialGradient id="moon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff7d6" stop-opacity="0.55"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient>
<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f1fb"/><stop offset="1" stop-color="#b9cbe4"/></linearGradient>
</defs>
<rect width="1600" height="1000" fill="url(#sky)"/>
${stars()}
<circle cx="1380" cy="150" r="140" fill="url(#moon)"/>
<circle cx="1380" cy="150" r="48" fill="#fbf3d4"/>
<circle cx="1362" cy="140" r="9" fill="#e9dfb8" opacity="0.6"/>
<circle cx="1395" cy="168" r="6" fill="#e9dfb8" opacity="0.6"/>
<path d="M0 760Q200 650 420 720T860 700T1260 690T1600 710V1000H0Z" fill="#7f97c0" opacity="0.55"/>
<path d="M0 820Q260 740 520 800T1040 790T1600 800V1000H0Z" fill="#a9bddb" opacity="0.7"/>
${tree(90, 900, 260, 3)}${tree(250, 905, 190, 5)}${tree(1530, 900, 230, 9)}
<path d="M0 880Q400 860 800 885T1600 875V1000H0Z" fill="url(#snow)"/>
<g>
<rect x="560" y="808" width="120" height="70" fill="#5a3a2a"/>
<path d="M545 812L620 760L695 812Z" fill="#eef4fb"/>
<rect x="580" y="830" width="28" height="24" fill="#ffd77a" class="st"/>
<rect x="630" y="830" width="28" height="24" fill="#ffd77a" class="st"/>
</g>
${snowman(p, label)}
${flakes()}
</svg>`
}

// ---------- 사용량 ----------

function pickWeekly(limits: SessionRateLimit[]): Weekly | null {
  const w = limits.find(l => l.kind === 'seven_day')
  return w === undefined ? null : { percent: w.percentUsed, resetsAt: w.resetsAt ?? null }
}

async function store($: EngineInterface, limits: SessionRateLimit[]): Promise<void> {
  const next = pickWeekly(limits)
  const prev = await read($, weekly)
  if (next === null && prev !== null) {
    return // 정보가 잠깐 빠지면 이전 값을 유지
  }
  if (prev?.percent === next?.percent) {
    return
  }
  await update($, weekly, () => next)
  if (prev !== null && next !== null) {
    for (const mark of [25, 50, 75, 100]) {
      if (prev.percent < mark && next.percent >= mark) {
        $.ui.toast(mark >= 100 ? '눈사람이 다 녹았어요 ☃️💧' : `눈사람이 ${mark}% 녹았어요 ☃️`)
      }
    }
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.log(unpainted)
    }
    const set = await $.theme.set(LOOK)
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
    try {
      const usage = await $.session.usage()
      await store($, usage.rateLimits)
    } catch (error) {
      $.ui.log(String(error))
    }
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await store($, e.rateLimits)
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    if (e.props.scene !== 'winter-night') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const w = await read($, weekly)
    const pct = w === null ? '알 수 없음' : `${Math.round(w.percent)}%`
    return <Svg source={scene(w)} alt={`눈 내리는 크리스마스 밤, 주간 사용량 ${pct}만큼 녹은 눈사람`} />
  })
}

// 테스트용으로 장면 생성기를 내보낸다.
export { scene }
