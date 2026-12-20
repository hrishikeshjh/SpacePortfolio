import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { POST } from './route'

let ipCounter = 1
function nextIp() {
  ipCounter += 1
  return `198.51.100.${ipCounter}`
}

function makeRequest(
  body: string,
  options: { contentType?: string; ip?: string; contentLength?: string } = {}
) {
  const headers = new Headers()
  if (options.contentType !== undefined) {
    headers.set('content-type', options.contentType)
  } else {
    headers.set('content-type', 'application/json')
  }
  headers.set('x-forwarded-for', options.ip ?? nextIp())
  if (options.contentLength !== undefined) {
    headers.set('content-length', options.contentLength)
  }

  return new Request('http://localhost:3000/api/send-resume', {
    method: 'POST',
    headers,
    body,
  })
}

describe('POST /api/send-resume', () => {
  const originalEnv = process.env
  const mockFetch = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    process.env = { ...originalEnv, RESEND_API_KEY: 're_test_key' }
    delete process.env.TURNSTILE_SECRET_KEY
    vi.stubGlobal('fetch', mockFetch)
  })

  afterEach(() => {
    process.env = originalEnv
    vi.unstubAllGlobals()
  })

  it('rejects empty body with 400', async () => {
    const res = await POST(makeRequest(''))
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Invalid request' })
  })

  it('rejects null JSON body with 400', async () => {
    const res = await POST(makeRequest('null'))
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Invalid request' })
  })

  it('rejects non-object JSON body with 400', async () => {
    const res = await POST(makeRequest('["a","b"]'))
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Invalid request' })
  })

  it('rejects malformed JSON without leaking parse errors', async () => {
    const res = await POST(makeRequest('{bad json'))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data).toEqual({ error: 'Invalid request' })
  })

  it('rejects wrong Content-Type with 415', async () => {
    const res = await POST(
      makeRequest(JSON.stringify({ name: 'Alice', email: 'alice@example.com' }), {
        contentType: 'text/plain',
      })
    )
    expect(res.status).toBe(415)
  })

  it('rejects bodies larger than 2 KB with 413', async () => {
    const oversized = JSON.stringify({
      name: 'Alice',
      email: 'alice@example.com',
      extra: 'x'.repeat(2100),
    })
    const res = await POST(makeRequest(oversized))
    expect(res.status).toBe(413)
  })

  it('rejects wrong field types with 400', async () => {
    const res = await POST(
      makeRequest(JSON.stringify({ name: { a: 1 }, email: ['a@b.co'] }))
    )
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Invalid request' })
  })

  it('rejects names longer than 60 characters with 400', async () => {
    const res = await POST(
      makeRequest(JSON.stringify({ name: 'a'.repeat(61), email: 'alice@example.com' }))
    )
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Invalid request' })
  })

  it('escapes HTML in name, strips control chars, and keeps subject clean', async () => {
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 'email_123' }), { status: 200 })
    )

    const payload = {
      name: "<b>PROBE</b> <a href='https://evil.example'>Click</a>\r\n",
      email: 'visitor@example.com',
    }
    const res = await POST(makeRequest(JSON.stringify(payload)))

    expect(res.status).toBe(200)
    expect(mockFetch).toHaveBeenCalledTimes(1)

    const [url, init] = mockFetch.mock.calls[0]
    expect(url).toBe('https://api.resend.com/emails')
    const sentBody = JSON.parse(init.body as string)

    expect(sentBody.subject).not.toContain('PROBE')
    expect(sentBody.subject).not.toContain('<')
    expect(sentBody.html).not.toContain('<b>PROBE</b>')
    expect(sentBody.html).not.toContain('<a href=')
    expect(sentBody.html).not.toContain('\r')
    expect(sentBody.html).toContain(
      '&lt;b&gt;PROBE&lt;/b&gt; &lt;a href=&#39;https://evil.example&#39;&gt;Click&lt;/a&gt;'
    )
  })

  it('sends resume PDF on happy path and returns success', async () => {
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 'email_456' }), { status: 200 })
    )

    const res = await POST(
      makeRequest(JSON.stringify({ name: 'Alice', email: 'alice@example.com' }))
    )
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(typeof data.message).toBe('string')

    const [, init] = mockFetch.mock.calls[0]
    const sentBody = JSON.parse(init.body as string)
    expect(sentBody.from).toContain('resume@hrishikeshjha.xyz')
    expect(sentBody.to).toBe('alice@example.com')
    expect(sentBody.attachments[0].filename).toBe('Hrishikesh_Jha_Resume.pdf')
    expect(sentBody.attachments[0].content.length).toBeGreaterThan(0)
  })

  it('returns 502 with generic message when Resend fails', async () => {
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Internal Resend secret detail' }), {
        status: 500,
      })
    )

    const res = await POST(
      makeRequest(JSON.stringify({ name: 'Alice', email: 'alice@example.com' }))
    )
    expect(res.status).toBe(502)
    const data = await res.json()
    expect(data).toEqual({ error: 'Failed to deliver email' })
  })

  it('enforces per-IP rate limit and returns 429 with Retry-After', async () => {
    mockFetch.mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify({ id: 'ok' }), { status: 200 }))
    )

    const ip = nextIp()
    const body = JSON.stringify({ name: 'Alice', email: 'alice@example.com' })

    for (let i = 0; i < 5; i += 1) {
      const res = await POST(makeRequest(body, { ip }))
      expect(res.status).toBe(200)
    }

    const limitedRes = await POST(makeRequest(body, { ip }))
    expect(limitedRes.status).toBe(429)
    expect(limitedRes.headers.get('Retry-After')).toBeTruthy()
    expect(Number(limitedRes.headers.get('Retry-After'))).toBeGreaterThan(0)
  })

  it('requires and verifies Turnstile token when TURNSTILE_SECRET_KEY is set', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'turnstile_secret'

    const missingTokenRes = await POST(
      makeRequest(JSON.stringify({ name: 'Alice', email: 'alice@example.com' }))
    )
    expect(missingTokenRes.status).toBe(400)

    mockFetch
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'email_789' }), { status: 200 })
      )

    const validRes = await POST(
      makeRequest(
        JSON.stringify({
          name: 'Alice',
          email: 'alice@example.com',
          turnstileToken: 'valid-token',
        })
      )
    )
    expect(validRes.status).toBe(200)
    expect(mockFetch).toHaveBeenCalledTimes(2)
    expect(mockFetch.mock.calls[0][0]).toBe(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify'
    )
  })
})
