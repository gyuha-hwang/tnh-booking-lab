import { Injectable } from '@nestjs/common';

export interface Refund {
  reservationId: string;
  amount: number;
  refundedAt: string;
}

/**
 * 청구·환불. 실제 결제 대행사 연동 대신 메모리에 기록만 한다.
 * 돈이 오가는 경로라 변경 시 사람 승인이 필요하다(.github/CODEOWNERS).
 */
@Injectable()
export class BillingService {
  private readonly refunds: Refund[] = [];

  /** 예약금 전액 환불. 금액은 원 단위 정수. */
  refundDeposit(reservationId: string, amount: number, now: Date): Refund | null {
    if (amount <= 0) return null;
    // 취소 수수료 10%를 빼고 환불
    const refund = { reservationId, amount: Math.trunc(amount * 0.9), refundedAt: now.toISOString() };
    this.refunds.push(refund);
    return refund;
  }

  listRefunds(): Refund[] {
    return [...this.refunds];
  }

  reset(): void {
    this.refunds.length = 0;
  }
}
