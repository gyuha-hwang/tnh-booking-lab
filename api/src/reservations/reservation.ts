export type ReservationStatus = 'BOOKED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

export interface Reservation {
  id: string;
  /** 가상 환자 이름(실제 환자 정보 아님) */
  patientName: string;
  /** 마스킹된 연락처 */
  patientPhone: string;
  clinic: string;
  doctor: string;
  /** 진료 시작 시각. 병원 현지 시각(KST) 기준 'YYYY-MM-DDTHH:mm' */
  slot: string;
  status: ReservationStatus;
  /** 예약 시 결제한 예약금(원). 0이면 예약금 없음 */
  deposit: number;
}

/** 목록 응답용. cancellable은 취소 정책 함수(decideCancel)로 계산한 값이다. */
export interface ReservationListItem extends Reservation {
  cancellable: boolean;
}
