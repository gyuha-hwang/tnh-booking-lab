import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BillingService } from '../billing/billing.service';
import { Clock } from '../common/clock';
import { CANCEL_CUTOFF_HOURS, decideCancel } from './cancel-policy';
import { Reservation, ReservationListItem } from './reservation';
import { ReservationsRepository } from './reservations.repository';

@Injectable()
export class ReservationsService {
  constructor(
    private readonly repo: ReservationsRepository,
    private readonly billing: BillingService,
    private readonly clock: Clock,
  ) {}

  list(): ReservationListItem[] {
    const now = this.clock.now();
    return this.repo.findAll().map((r) => ({
      ...r,
      cancellable: decideCancel(r, now).allowed,
    }));
  }

  policy() {
    return { cutoffHours: CANCEL_CUTOFF_HOURS };
  }

  cancel(id: string) {
    const r = this.repo.findById(id);
    if (!r) throw new NotFoundException({ code: 'NOT_FOUND' });
    const now = this.clock.now();
    const decision = decideCancel(r, now);
    if (!decision.allowed) {
      throw new ConflictException({ code: decision.reason });
    }
    const updated: Reservation = { ...r, status: 'CANCELLED' };
    this.repo.save(updated);
    const refund = this.billing.refundDeposit(r.id, r.deposit, now);
    return { reservation: updated, refund };
  }

  reset(): void {
    this.repo.seed();
    this.billing.reset();
  }
}
