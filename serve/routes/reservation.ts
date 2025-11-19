// 日本語コメントのみ
import { Router } from 'express'
import { house } from './house.ts'
import { randomUUID } from 'node:crypto'
import { sendSesMail } from '../routes/email_confirm.ts'

const router = Router()

// 予約API
router.post('/reservations', async (req, res) => {
  const b = req.body as any

  // --- 必須チェック ---
  if (!b.room_id) return res.status(400).json({ success:false, error:'ROOM_ID_REQUIRED' })
  if (!b.guest_name) return res.status(400).json({ success:false, error:'NAME_REQUIRED' })
  if (!b.guest_email) return res.status(400).json({ success:false, error:'EMAIL_REQUIRED' })
  if (!b.guest_tel) return res.status(400).json({ success:false, error:'TEL_REQUIRED' })

  // --- 部屋情報 ---
  const room = house.find(r => r.room_id === b.room_id)
  if (!room) return res.status(404).json({ success:false, error:'ROOM_NOT_FOUND' })

  // --- 定員チェック ---
  const capPlusOne = room.room_capacity + 1
  if (typeof b.guests !== 'number' || b.guests < 1) {
    return res.status(422).json({ success:false, error:'INVALID_GUESTS' })
  }
  if (b.guests > capPlusOne) {
    return res.status(422).json({ success:false, error:`CAPACITY_EXCEEDED_MAX_${capPlusOne}` })
  }

  // --- 予約ID生成 ---
  const reservationId = randomUUID()

  // --- メール本文 ---
  const subject = '【Guesthouse】ご予約内容の確認'
  const html = `
    <div style="font-family:sans-serif">
      <p>${b.guest_name} 様</p>
      <p>この度はご予約ありがとうございます。</p>
      <p>以下の内容で予約を承りました。</p>
      <hr/>
      <p><b>お部屋：</b>${room.room_name}</p>
      <p><b>ご宿泊人数：</b>${b.guests} 名</p>
      <p><b>チェックイン：</b>${b.checkin_date}</p>
      <p><b>チェックアウト：</b>${b.checkout_date}</p>
      <p><b>予約番号：</b>${reservationId}</p>
      <hr/>
      <p>本メールは自動送信です。内容にお間違いがある場合はご連絡ください。</p>
    </div>
  `
  const text = `
${b.guest_name} 様

この度はご予約ありがとうございます。
以下の内容で予約を承りました。

お部屋：${room.room_name}
ご宿泊人数：${b.guests} 名
チェックイン：${b.checkin_date}
チェックアウト：${b.checkout_date}
予約番号：${reservationId}
`

  // --- SESでメール送信 ---
  try {
    await sendSesMail({
      to: b.guest_email,
      from: process.env.SES_FROM!, // 認証済みメール or ドメイン
      subject,
      textBody: text,
      htmlBody: html,
    })
    console.log(`[SES] メール送信完了 → ${b.guest_email}`)
  } catch (err) {
    console.error('[SES ERROR]', err)
    // メール失敗でも予約は成功扱いにする
  }

  // --- 応答 ---
  return res.json({ success:true, reservation_id: reservationId })
})

export default router
