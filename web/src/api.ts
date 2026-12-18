export type ReservationStatus = 'BOOKED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

export interface Reservation {
  id: string;
  patientName: string;
  patientPhone: string;
  clinic: string;
  doctor: string;
  slot: string;
  status: ReservationStatus;
  deposit: number;
  /** 서버가 계산한 취소 허용 여부. 화면은 이 값만 따른다. */
  cancellable: boolean;
}

export async function fetchReservations(): Promise<Reservation[]> {
  const res = await fetch('/api/reservations');
  if (!res.ok) throw new Error(`목록을 불러오지 못했습니다 (${res.status})`);
  return res.json();
}

export type CancelResult = { ok: true } | { ok: false; code: string };

export async function cancelReservation(id: string): Promise<CancelResult> {
  const res = await fetch(`/api/reservations/${id}/cancel`, { method: 'POST' });
  if (res.ok) return { ok: true };
  const body = await res.json().catch(() => ({}));
  return { ok: false, code: body.code ?? 'UNKNOWN' };
}
