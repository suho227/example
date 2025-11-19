// serve/routes/contact.ts
import { Router } from 'express'
import { sendSesMail } from './email_confirm.ts' // ✅ 함수명/경로 확인

const router = Router()

router.post('/contact', async (req, res) => {
  const { email: userEmail, name: userName, message } = req.body ?? {}

  if (!userEmail || !message) {
    return res.status(400).json({ success: false, error: 'email and message required' })
  }

  try {
    await sendSesMail({
  to: 'your_target_email@example.com',
  from: 'dntngh51@gmail.com',   // ✅ 이메일 Identity 인증된 주소
  replyTo: userEmail,           // 사용자가 입력한 이메일 (답장용)
  subject: `Contact from ${userName || 'Anonymous'}`,
  textBody: `From: ${userEmail}\n\n${message}`,
})
    return res.json({ success: true })
  } catch (err) {
    console.error('[contact] sendSesMail error:', err)
    return res.status(500).json({ success: false, error: 'Failed to send email' })
  }
})

export default router