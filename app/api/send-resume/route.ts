import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { z } from 'zod'
import { createRateLimiter, getClientIp } from '@/lib/rate-limit'
import { escapeHtml, stripControlChars } from '@/lib/sanitize'

const MAX_BODY_BYTES = 2048
const RATE_LIMIT_MAX_REQUESTS = 5
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000

const rateLimiter = createRateLimiter({
  maxRequests: RATE_LIMIT_MAX_REQUESTS,
  windowMs: RATE_LIMIT_WINDOW_MS,
})

const sendResumeSchema = z.object({
  name: z
    .string()
    .transform((val) => stripControlChars(val).trim())
    .pipe(z.string().min(1).max(60)),
  email: z.string().trim().min(1).max(254).email(),
  turnstileToken: z.string().trim().optional(),
})

function findResumePath(): string | null {
  const publicDir = path.join(process.cwd(), 'public')
  const candidates = [
    'resume.pdf',
    'resume.pdf.pdf',
    'resume-placeholder.pdf',
    'resume-placeholder.pdf.pdf',
  ]

  for (const file of candidates) {
    const candidatePath = path.join(publicDir, file)
    if (fs.existsSync(candidatePath)) {
      return candidatePath
    }
  }

  return null
}

async function verifyTurnstileToken(
  secret: string,
  token: string,
  remoteIp: string
): Promise<boolean> {
  const verifyResponse = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret,
        response: token,
        remoteip: remoteIp !== 'unknown' ? remoteIp : undefined,
      }),
    }
  )

  if (!verifyResponse.ok) {
    console.error('Turnstile verification HTTP error:', verifyResponse.status)
    return false
  }

  const verifyData = (await verifyResponse.json()) as { success?: boolean }
  return verifyData.success === true
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request)
    const rateLimit = rateLimiter.check(clientIp)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
        }
      )
    }

    const contentType = request.headers.get('content-type') ?? ''
    const mediaType = contentType.split(';')[0]?.trim().toLowerCase()
    if (mediaType !== 'application/json') {
      return NextResponse.json({ error: 'Unsupported media type' }, { status: 415 })
    }

    const contentLengthHeader = request.headers.get('content-length')
    if (contentLengthHeader !== null) {
      const contentLength = Number(contentLengthHeader)
      if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
        return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
      }
    }

    const rawBody = await request.text()
    if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
    }

    if (!rawBody.trim()) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    let parsedBody: unknown
    try {
      parsedBody = JSON.parse(rawBody)
    } catch {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    if (typeof parsedBody !== 'object' || parsedBody === null || Array.isArray(parsedBody)) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    const validation = sendResumeSchema.safeParse(parsedBody)
    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    const { name, email, turnstileToken } = validation.data

    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY
    if (turnstileSecret) {
      if (!turnstileToken) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
      }
      const isTurnstileValid = await verifyTurnstileToken(
        turnstileSecret,
        turnstileToken,
        clientIp
      )
      if (!isTurnstileValid) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
      }
    }

    const resumePath = findResumePath()
    if (!resumePath) {
      console.error('Resume PDF file not found on the server')
      return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
    }

    const fileBuffer = fs.readFileSync(resumePath)
    const base64Content = fileBuffer.toString('base64')

    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      console.log('--------------------------------------------------')
      console.log('📧 AUTOMATION SIMULATION SUCCESSFUL!')
      console.log(`To: ${email}`)
      console.log(`Name: ${name}`)
      console.log(`Resume file size: ${fileBuffer.length} bytes`)
      console.log(
        'NOTE: To send actual emails, please define the RESEND_API_KEY environment variable in your .env file.'
      )
      console.log('--------------------------------------------------')

      return NextResponse.json({
        success: true,
        message: 'Mock transmission successful. Add RESEND_API_KEY to send actual emails.',
        mocked: true,
      })
    }

    const safeName = escapeHtml(name)

    let resendResponse: Response
    try {
      resendResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: 'Hrishikesh Jha <resume@hrishikeshjha.xyz>',
          to: email,
          subject: 'My spacenaut has arrived — Hrishikesh Jha Resume',
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px; background-color: #0f0f15; color: #ffffff;">
              <h2 style="color: #a855f7; border-bottom: 1px solid #333; padding-bottom: 10px;">Hello ${safeName}!</h2>
              <p style="font-size: 16px; line-height: 1.6; color: #dddddd;">Thanks for visiting my portfolio. As requested, my spacenaut has delivered my latest resume PDF directly to your inbox!</p>
              <p style="font-size: 16px; line-height: 1.6; color: #dddddd;">Please find the PDF attached to this email.</p>
              <br />
              <p style="font-size: 14px; color: #888888;">Best regards,</p>
              <p style="font-size: 16px; font-weight: bold; color: #ffffff; margin-top: -5px;">Hrishikesh Jha</p>
            </div>
          `,
          attachments: [
            {
              content: base64Content,
              filename: 'Hrishikesh_Jha_Resume.pdf',
            },
          ],
        }),
      })
    } catch (resendError) {
      console.error('Resend network error:', resendError)
      return NextResponse.json({ error: 'Failed to deliver email' }, { status: 502 })
    }

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text().catch(() => '')
      console.error('Resend API error:', resendResponse.status, errorText)
      return NextResponse.json({ error: 'Failed to deliver email' }, { status: 502 })
    }

    return NextResponse.json({ success: true, message: 'Email sent successfully via Resend!' })
  } catch (error) {
    console.error('Error in send-resume API:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
