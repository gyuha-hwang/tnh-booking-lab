import { Reservation } from './reservation';

/** 진료 시작 몇 시간 전까지 취소할 수 있는가 (병원 운영 정책) */
export const CANCEL_CUTOFF_HOURS = 3;

const MS_PER_HOUR = 3_600_000;
const KST_OFFSET = '+09:00';

export type CancelRejectReason =
  | 'TOO_LATE'
  | 'ALREADY_CANCELLED'
  | 'PAST_APPOINTMENT'
  | 'NOT_CANCELLABLE_STATUS';

export type CancelDecision =
  | { allowed: true }
  | { allowed: false; reason: CancelRejectReason };

/** 병원 현지 시각으로 저장된 진료 시작까지 남은 시간 */
export function hoursUntil(slot: string, now: Date): number {
  const start = new Date(`${slot}${KST_OFFSET}`);
  return (start.getTime() - now.getTime()) / MS_PER_HOUR;
}

/** 예약을 지금 취소할 수 있는지 판단한다. 상태 사유가 시간 사유보다 먼저다. */
export function decideCancel(
  reservation: Pick<Reservation, 'slot' | 'status'>,
  now: Date,
): CancelDecision {
  if (reservation.status === 'CANCELLED') {
    return { allowed: false, reason: 'ALREADY_CANCELLED' };
  }
  if (reservation.status === 'COMPLETED' || reservation.status === 'NO_SHOW') {
    return { allowed: false, reason: 'NOT_CANCELLABLE_STATUS' };
  }
  const left = hoursUntil(reservation.slot, now);
  if (left < 0) {
    return { allowed: false, reason: 'PAST_APPOINTMENT' };
  }
  if (left >= CANCEL_CUTOFF_HOURS) {
    return { allowed: true };
  }
  return { allowed: false, reason: 'TOO_LATE' };
}
