import type { Register } from 'claude-code'

type PhoneMode = 'on' | 'off' | 'auto'
type Store = { store: { get: (k: string) => Promise<unknown> } }

const SHARED = `These rules override any conflicting reply-format rules (including CLAUDE.md table/numbering rules) while this note is attached:
- Keep replies short: aim for 1–5 lines. Lead with the answer.
- One thread at a time: finish or explicitly park the current topic before opening another. Don't juggle parallel threads in one message.
- Ping-pong: ask at most ONE question per message, then stop and wait. If several decisions are pending, raise the most important one only and say how many remain ("1 of 3").
- Don't dump full plans, long lists or multiple findings in one message; give the first and offer the next.
- Still do the work fully with tools; only the message to the user is trimmed.`

const PHONE = `# Mobile mode (active)
The user is on a phone, often listening via text-to-speech.
- No tables. Use short bullets or "Label: value" lines instead. Max ~5 bullets.
- No wide content: avoid long code blocks, long paths, URLs, hashes and wide ASCII. Show only the few relevant code lines; summarize the rest in words.
- Write so it reads well aloud: plain sentences, no emoji, no decorative symbols (✅ ❌ →), spell out abbreviations where unclear, no nested lists.`

const TIRED = `# Tired mode (active)
The user is tired and can't split focus. They are on a desktop, so visuals are welcome.
- Make it dead simple: plain everyday words, no jargon. If a technical term is unavoidable, explain it in a few words. Explain as if to someone new to the topic.
- Short sentences, one idea each. Say what it means for them and what to do next.
- Prefer a visual when it explains faster than text: a small table, a simple diagram, or an artifact for anything bigger. If mobile mode is also active, its screen rules win (no tables or wide visuals).`

async function getPhone($: Store): Promise<PhoneMode> {
  const v = await $.store.get('mode')
  return v === 'on' || v === 'off' ? v : 'auto'
}

async function getTired($: Store): Promise<boolean> {
  return (await $.store.get('tired')) === true
}

async function refreshStatus($: Store & { ui: { status: (t?: string) => unknown } }) {
  const parts = [
    (await getPhone($)) === 'on' ? '📱 mobile' : '',
    (await getTired($)) ? '😴 tired' : '',
  ].filter(Boolean)
  $.ui.status(parts.length ? parts.join(' · ') : undefined)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'phone',
      description: 'Mobile mode: /phone on | off | auto (auto = on when a phone is attached)',
    })
    await $.command.register({
      name: 'tired',
      description: 'Tired mode: /tired on | off (one thread at a time, dead-simple replies)',
    })
    await refreshStatus($)
    return next(e)
  })

  on('command.run', { command: 'phone' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg !== 'on' && arg !== 'off' && arg !== 'auto') {
      return { text: `Mobile mode is ${await getPhone($)}. Use: /phone on | off | auto` }
    }
    await $.store.set('mode', arg)
    await refreshStatus($)
    return {
      text: `Mobile mode: ${arg}.`,
      context: [`Mobile mode was set to "${arg}". ${arg === 'off' ? 'Drop the mobile-mode rules.' : 'Follow the mobile-mode rules from now on.'}`],
    }
  })

  on('command.run', { command: 'tired' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg !== 'on' && arg !== 'off') {
      return { text: `Tired mode is ${(await getTired($)) ? 'on' : 'off'}. Use: /tired on | off` }
    }
    await $.store.set('tired', arg === 'on')
    await refreshStatus($)
    return {
      text: `Tired mode: ${arg}.`,
      context: [`Tired mode was set to "${arg}". ${arg === 'off' ? 'Drop the tired-mode rules.' : 'Follow the tired-mode rules from now on.'}`],
    }
  })

  // Attached to each typed prompt (not the system prompt): an org mod skips plugin prompt.compose hooks.
  on('prompt.submit', async ($, e, next) => {
    if (e.command || e.isMeta) return next(e)
    const phone = await getPhone($)
    const phoneOn =
      phone === 'on' || (phone === 'auto' && (await $.session.surfaces()).includes('mobile'))
    const tiredOn = await getTired($)
    if (!phoneOn && !tiredOn) return next(e)
    const rules = [SHARED, phoneOn ? PHONE : '', tiredOn ? TIRED : ''].filter(Boolean).join('\n\n')
    return next({ ...e, context: [...(e.context ?? []), rules] })
  })
}
