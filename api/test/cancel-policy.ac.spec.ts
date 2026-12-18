import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { Clock, FixedClock } from '../src/common/clock';
import { ReservationStatus } from '../src/reservations/reservation';
import { ReservationsRepository } from '../src/reservations/reservations.repository';

const now = new Date('2026-12-18T09:00:00+09:00');
const reservationId = 'R-AC-101';

describe('ISSUE-101 예약 취소 수용 기준', () => {
  let app: INestApplication;
  let reservations: ReservationsRepository;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(Clock)
      .useValue(new FixedClock(now))
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
    reservations = app.get(ReservationsRepository);
  });

  afterEach(async () => {
    await app.close();
  });

  function cancel(slot: string, status: ReservationStatus = 'BOOKED') {
    reservations.save({
      id: reservationId,
      patientName: '가상 환자',
      patientPhone: '010-****-0000',
      clinic: '가상 병원',
      doctor: '가상 의사',
      slot,
      status,
      deposit: 0,
    });
    return request(app.getHttpServer()).post(`/api/reservations/${reservationId}/cancel`);
  }

  it.each([
    ['3시간', '2026-12-18T12:00'],
    ['5시간', '2026-12-18T14:00'],
  ])('[AC-1] 진료까지 %s 남은 BOOKED 예약을 취소한다', async (_remaining, slot) => {
    const response = await cancel(slot).expect(200);
    expect(response.body.reservation).toMatchObject({
      id: reservationId,
      status: 'CANCELLED',
    });
  });

  it('[AC-2] 진료까지 2시간 59분 남으면 409 TOO_LATE를 응답한다', async () => {
    const response = await cancel('2026-12-18T11:59').expect(409);
    expect(response.body.code).toBe('TOO_LATE');
  });

  it('[AC-3] 진료 시각이 지난 BOOKED 예약은 409 PAST_APPOINTMENT를 응답한다', async () => {
    const response = await cancel('2026-12-17T23:00').expect(409);
    expect(response.body.code).toBe('PAST_APPOINTMENT');
  });

  it('[AC-4] 이미 취소한 예약은 409 ALREADY_CANCELLED를 응답한다', async () => {
    const response = await cancel('2026-12-19T15:00', 'CANCELLED').expect(409);
    expect(response.body.code).toBe('ALREADY_CANCELLED');
  });

  it.each(['COMPLETED', 'NO_SHOW'] as const)(
    '[AC-5] %s 상태의 예약은 409 NOT_CANCELLABLE_STATUS를 응답한다',
    async (status) => {
      const response = await cancel('2026-12-19T15:00', status).expect(409);
      expect(response.body.code).toBe('NOT_CANCELLABLE_STATUS');
    },
  );

  it('[AC-6] 서버 시간대와 관계없이 KST로 1분 지난 예약은 PAST_APPOINTMENT를 응답한다', async () => {
    const response = await cancel('2026-12-18T08:59').expect(409);
    expect(response.body.code).toBe('PAST_APPOINTMENT');
  });

  it('[AC-7] 취소 정책 조회가 3시간 기준을 응답한다', async () => {
    const response = await request(app.getHttpServer()).get('/api/policy/cancel').expect(200);
    expect(response.body).toEqual({ cutoffHours: 3 });
  });
});
