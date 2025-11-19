import { type ApiResult } from './types';

// 예약 생성
export interface MakeReservationPayload {
  room_id: string;
  checkin_date: string;   // 'YYYY-MM-DD'
  checkout_date: string;  // 'YYYY-MM-DD'
  guests: number;
  guest_name: string;
  guest_email: string;
  guest_tel: string;
}

export async function makeReservation(
  payload: MakeReservationPayload
): Promise<ApiResult<{ id: string; status: 'PENDING' | 'CONFIRMED' }>> {
  try {
    // TODO: 실제 서버 연동
    // const res = await fetch('/api/reservations', { method:'POST', body: JSON.stringify(payload) });

    // mock
    await new Promise(r => setTimeout(r, 400));
    if (!payload.room_id) throw new Error('room_id required');
    return { success: true, data: { id: 'resv-0001', status: 'PENDING' } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

// 이메일 토큰 확인(확정)
export async function confirmReservationByEmail(
  token: string
): Promise<ApiResult<{ confirmed: boolean }>> {
  try {
    await new Promise(r => setTimeout(r, 500));
    if (!token?.trim()) throw new Error('Invalid token');
    return { success: true, data: { confirmed: true } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}
