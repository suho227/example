import { sendMail } from './email_confirm.js'

// 실제 수신할 이메일 주소로 테스트
sendMail(
  'dntngh51@gmail.com',
  '테스트 메일 제목',
  '안녕하세요! Nodemailer 테스트 메일입니다.'
).then(() => {
  console.log('✅ 메일 전송 성공')
}).catch(err => {
  console.error('❌ 메일 전송 실패:', err)
})
