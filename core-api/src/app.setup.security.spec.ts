import { Body, Controller, Get, Post, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configureApp } from './app.setup.js';

@Controller('security-probe')
class SecurityProbeController {
  @Get()
  getOk() {
    return { ok: true };
  }

  @Post()
  postEcho(@Body() body: Record<string, unknown>) {
    return { received: Object.keys(body).length };
  }
}

describe('configureApp security hardening', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [SecurityProbeController],
    }).compile();

    app = configureApp(
      moduleRef.createNestApplication({ bodyParser: false }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('sets Content-Security-Policy and baseline security headers', async () => {
    const res = await request(app.getHttpServer())
      .get('/security-probe')
      .expect(200);

    expect(res.headers['content-security-policy']).toBe(
      "default-src 'none'; frame-ancestors 'none'",
    );
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
  });

  it('rejects POST from an unauthorized Origin with 403', async () => {
    const res = await request(app.getHttpServer())
      .post('/security-probe')
      .set('Origin', 'https://evil.example')
      .send({ hello: 'world' })
      .expect(403);

    expect(res.body).toMatchObject({ statusCode: 403 });
  });

  it('allows POST from an allowlisted Origin', async () => {
    const res = await request(app.getHttpServer())
      .post('/security-probe')
      .set('Origin', 'https://logen-phongtro.vercel.app')
      .send({ hello: 'world' })
      .expect(201);

    expect(res.body).toEqual({ received: 1 });
  });

  it('returns 400 for malformed JSON payloads', async () => {
    const res = await request(app.getHttpServer())
      .post('/security-probe')
      .set('Origin', 'https://logen-phongtro.vercel.app')
      .set('Content-Type', 'application/json')
      .send('{"broken": ')
      .expect(400);

    expect(res.body).toMatchObject({ statusCode: 400 });
  });

  it('returns 413 for payloads exceeding 512kb', async () => {
    const oversized = JSON.stringify({ data: 'x'.repeat(600 * 1024) });
    const res = await request(app.getHttpServer())
      .post('/security-probe')
      .set('Origin', 'https://logen-phongtro.vercel.app')
      .set('Content-Type', 'application/json')
      .send(oversized)
      .expect(413);

    expect(res.body).toMatchObject({ statusCode: 413 });
  });
});
