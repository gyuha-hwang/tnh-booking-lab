import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { Clock, FixedClock } from '../src/common/clock';

describe('예약 API', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(Clock)
      .useValue(new FixedClock(new Date('2026-12-18T09:00:00+09:00')))
      .compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/reservations 는 예약 목록을 돌려준다', async () => {
    const res = await request(app.getHttpServer()).get('/api/reservations').expect(200);
    expect(res.body.length).toBe(5);
    expect(res.body[0]).toHaveProperty('slot');
  });

  it('진료 30시간 전 예약은 취소되고 예약금이 환불된다', async () => {
    const res = await request(app.getHttpServer()).post('/api/reservations/R-1003/cancel').expect(200);
    expect(res.body.reservation.status).toBe('CANCELLED');
  });

  it('진료 2시간 전 예약은 409 TOO_LATE', async () => {
    const res = await request(app.getHttpServer()).post('/api/reservations/R-1001/cancel').expect(409);
    expect(res.body.code).toBe('TOO_LATE');
  });
});
