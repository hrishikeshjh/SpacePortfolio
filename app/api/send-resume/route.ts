import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: Request) {
  try {
    const { name, email } = await request.json()

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 })
    }

    const publicDir = path.join(process.cwd(), 'public')
    const candidates = [
      'resume.pdf',
      'resume.pdf.pdf',
      'resume-placeholder.pdf',
      'resume-placeholder.pdf.pdf'
    ]

    let resumePath = ''
    for (const file of candidates) {
      const p = path.join(publicDir, file)
      if (fs.existsSync(p)) {
        resumePath = p
        break
      }
    }

    if (!resumePath) {
      return NextResponse.json({ error: 'Resume PDF file not found on the server' }, { status: 500 })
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
      console.log('NOTE: To send actual emails, please define the RESEND_API_KEY environment variable in your .env file.')
      console.log('--------------------------------------------------')

      return NextResponse.json({
        success: true,
        message: 'Mock transmission successful. Add RESEND_API_KEY to send actual emails.',
        mocked: true,
      })
    }

    // Send actual email using Resend API
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: 'Hrishikesh Jha <onboarding@resend.dev>', // Default sender for sandbox. Update to custom domain in production.
        to: email,
        subject: `${name}, my spacenaut has arrived!`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px; background-color: #0f0f15; color: #ffffff;">
            <h2 style="color: #a855f7; border-bottom: 1px solid #333; padding-bottom: 10px;">Hello ${name}!</h2>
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

    const responseData = await response.json()

    if (!response.ok) {
      console.error('Resend API error:', responseData)
      return NextResponse.json({ error: responseData.message || 'Failed to send email via Resend' }, { status: response.status })
    }

    return NextResponse.json({ success: true, message: 'Email sent successfully via Resend!' })
  } catch (error: any) {
    console.error('Error in send-resume API:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
