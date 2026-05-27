import nodemailer from 'nodemailer'
import {
  getAlertFromAddress,
  getAlertRecipient,
  isAlertEmailConfigured,
} from '@/lib/alerts/config'
import {
  buildAlertHtmlBody,
  buildAlertSubject,
  buildAlertTextBody,
} from '@/lib/alerts/format'
import type { ProjectAlert } from '@/lib/alerts/types'

async function sendViaResend(alert: ProjectAlert): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) return

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: getAlertFromAddress(),
      to: [getAlertRecipient()],
      subject: buildAlertSubject(alert),
      text: buildAlertTextBody(alert),
      html: buildAlertHtmlBody(alert),
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Resend API failed (${response.status}): ${body}`)
  }
}

async function sendViaSmtp(alert: ProjectAlert): Promise<void> {
  const host = process.env.SMTP_HOST?.trim()
  const user = process.env.SMTP_USER?.trim()
  const pass = process.env.SMTP_PASS?.trim()

  if (!host || !user || !pass) return

  const port = Number(process.env.SMTP_PORT ?? 587)
  const secure = process.env.SMTP_SECURE === 'true' || port === 465

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  })

  await transporter.sendMail({
    from: getAlertFromAddress(),
    to: getAlertRecipient(),
    subject: buildAlertSubject(alert),
    text: buildAlertTextBody(alert),
    html: buildAlertHtmlBody(alert),
  })
}

export async function sendProjectAlertEmail(alert: ProjectAlert): Promise<void> {
  if (!isAlertEmailConfigured()) {
    throw new Error('Alert email is not configured')
  }

  if (process.env.RESEND_API_KEY?.trim()) {
    await sendViaResend(alert)
    return
  }

  await sendViaSmtp(alert)
}
