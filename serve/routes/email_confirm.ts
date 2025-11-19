// serve/email_confirm.ts
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses'

export interface SendMailParams {
  to: string
  from: string
  subject: string
  textBody: string
  htmlBody?: string
  replyTo?: string
}

const ses = new SESClient({ region: process.env.AWS_REGION || 'ap-northeast-1' })

export async function sendSesMail(params: SendMailParams) {
  const cmd = new SendEmailCommand({
    Destination: { ToAddresses: [params.to] },
    Source: params.from, // SES에서 인증된 메일/도메인이어야 함
    ReplyToAddresses: params.replyTo ? [params.replyTo] : [],
    Message: {
      Subject: { Data: params.subject, Charset: 'UTF-8' },
      Body: {
        Text: { Data: params.textBody, Charset: 'UTF-8' },
        ...(params.htmlBody
          ? { Html: { Data: params.htmlBody, Charset: 'UTF-8' } }
          : {}),
      },
    },
  })
  return ses.send(cmd)
}
