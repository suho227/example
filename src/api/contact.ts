// お問い合わせ送信API（モック）
import type { ApiResult } from './types'

export interface ContactPayload {
  email: string
  message: string
  name?: string
}

export async function sendContactMessage(
  payload: ContactPayload
): Promise<ApiResult<{ id: string }>> {
  try {
    // TODO: サーバ準備後に実APIへ差し替え
    // const res = await fetch('/api/contact', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(payload)
    // })
    // if (!res.ok) return { success: false, error: 'HTTP ' + res.status }
    // const data = await res.json()
    // return { success: true, data }

    // --- mock動作 ---
    await new Promise(r => setTimeout(r, 400)) // 疑似レイテンシ
    if (!payload.email?.trim() || !payload.message?.trim()) {
      return { success: false, error: '必須項目が未入力です' }
    }
    // 簡易メール形式チェック（あくまでデモ）
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      return { success: false, error: 'メール形式が不正です' }
    }
    return { success: true, data: { id: 'ct-' + Date.now() } }
  } catch (e) {
    return { success: false, error: (e as Error).message }
  }
}
