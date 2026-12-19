import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import { Analysis } from '../src/models/Analysis.js';
import { User } from '../src/models/User.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Analysis.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

const registerTestUser = async (overrides = {}) => {
  const payload = {
    name: overrides.name || 'Test Student',
    email: overrides.email || 'student@example.com',
    password: overrides.password || 'secret123',
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return {
    token: res.body.data.token,
    user: res.body.data.user,
    response: res,
  };
};

describe('Auth API', () => {
  test('registers user, hashes password, and excludes password from response', async () => {
    const { response, user } = await registerTestUser();
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(user.password).toBeUndefined();

    const storedUser = await User.findById(user.id).select('+password');
    expect(storedUser.password).not.toBe('secret123');
  });

  test('rejects duplicate email registration', async () => {
    await registerTestUser({ email: 'dup@example.com' });
    const res = await request(app).post('/api/auth/register').send({
      name: 'Another User',
      email: 'dup@example.com',
      password: 'password123',
    });
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('logs in valid user and rejects wrong password', async () => {
    await registerTestUser({ email: 'login@example.com', password: 'password123' });

    const validLogin = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'password123',
    });
    expect(validLogin.status).toBe(200);
    expect(validLogin.body.data.token).toBeTruthy();

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'wrongpassword',
    });
    expect(badLogin.status).toBe(401);
  });

  test('returns current user on GET /api/auth/me and blocks unauthenticated calls', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const { token } = await registerTestUser({ email: 'me@example.com' });
    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe('me@example.com');
    expect(me.body.data.user.password).toBeUndefined();
  });
});

describe('Analyze, History, Report, Delete & Stats API', () => {
  test('analyzes scam input and stores result', async () => {
    const { token } = await registerTestUser();
    const res = await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${token}`)
      .send({
        inputText: 'URGENT: Your SBI KYC expired. Share OTP immediately.',
        inputUrl: 'http://sbi-kyc.xyz/login',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.analysis.riskLevel).toBe('High');
    expect(res.body.data.analysis.riskScore).toBeGreaterThanOrEqual(60);
    expect(res.body.data.analysis.reasons.length).toBeGreaterThan(0);
  });

  test('rejects empty analyze payload', async () => {
    const { token } = await registerTestUser();
    const res = await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${token}`)
      .send({ inputText: '', inputUrl: '' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('filters and paginates analysis history scoped to user', async () => {
    const { token: user1Token } = await registerTestUser({ email: 'u1@example.com' });
    const { token: user2Token } = await registerTestUser({ email: 'u2@example.com' });

    await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        inputText: 'URGENT: Share OTP for SBI KYC.',
        inputUrl: 'http://sbi-kyc.xyz',
      });

    await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ inputText: 'Team meeting at 3 PM.' });

    await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ inputText: 'Congratulations! You won a lottery jackpot.' });

    const allUser1 = await request(app)
      .get('/api/analyses?page=1&limit=1')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(allUser1.status).toBe(200);
    expect(allUser1.body.data.analyses).toHaveLength(1);
    expect(allUser1.body.data.pagination.total).toBe(2);
    expect(allUser1.body.data.pagination.totalPages).toBe(2);

    const highOnly = await request(app)
      .get('/api/analyses?risk=High')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(highOnly.status).toBe(200);
    expect(highOnly.body.data.analyses).toHaveLength(1);
    expect(highOnly.body.data.analyses[0].riskLevel).toBe('High');
  });

  test('reports and deletes own analysis while blocking access to another user analysis', async () => {
    const { token: ownerToken } = await registerTestUser({ email: 'owner@example.com' });
    const { token: otherToken } = await registerTestUser({ email: 'other@example.com' });

    const created = await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ inputText: 'FedEx parcel held at customs. Pay fee at http://192.168.1.2/pay' });

    const id = created.body.data.analysis._id;

    const otherGet = await request(app)
      .get(`/api/analyses/${id}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(otherGet.status).toBe(404);

    const reported = await request(app)
      .patch(`/api/analyses/${id}/report`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ reportNote: 'Confirmed SMS phishing attempt' });

    expect(reported.status).toBe(200);
    expect(reported.body.data.analysis.reportedAsScam).toBe(true);
    expect(reported.body.data.analysis.reportNote).toBe('Confirmed SMS phishing attempt');

    const deleted = await request(app)
      .delete(`/api/analyses/${id}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(deleted.status).toBe(200);

    const afterDelete = await request(app)
      .get(`/api/analyses/${id}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(afterDelete.status).toBe(404);
  });

  test('computes user dashboard stats using aggregation pipeline', async () => {
    const { token } = await registerTestUser({ email: 'stats@example.com' });

    const highRes = await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${token}`)
      .send({
        inputText: 'URGENT: Share OTP and password now.',
        inputUrl: 'http://paypa1-alert.xyz',
      });

    await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${token}`)
      .send({ inputText: 'Let us catch up tomorrow at lunch.' });

    await request(app)
      .patch(`/api/analyses/${highRes.body.data.analysis._id}/report`)
      .set('Authorization', `Bearer ${token}`)
      .send({ reportNote: 'Reported to bank' });

    const statsRes = await request(app)
      .get('/api/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.totalChecks).toBe(2);
    expect(statsRes.body.data.reportedCount).toBe(1);
    expect(statsRes.body.data.riskBreakdown.High).toBe(1);
    expect(statsRes.body.data.riskBreakdown.Low).toBe(1);
    expect(statsRes.body.data.topCategories.length).toBeGreaterThanOrEqual(2);
  });
});
