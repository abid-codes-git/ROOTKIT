const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { Op } = require('sequelize');

const env = require('../src/config/env');
const { createApp } = require('../src/app');
const { createTestClient } = require('./helpers/testClient');

function createInMemoryUserModel() {
  const store = [];

  return {
    _store: store,
    async findOne({ where }) {
      if (where[Op.or]) {
        return (
          store.find((u) =>
            where[Op.or].some((cond) =>
              Object.entries(cond).every(([k, v]) => u[k] === v)
            )
          ) || null
        );
      }
      return (
        store.find((u) =>
          Object.entries(where).every(([k, v]) => u[k] === v)
        ) || null
      );
    },
    async findByPk(id, options = {}) {
      const found = store.find((u) => u.id === id) || null;
      if (!found) return null;
      if (options.attributes) {
        const picked = {};
        for (const attr of options.attributes) {
          picked[attr] = found[attr];
        }
        return picked;
      }
      return { ...found };
    },
    async findAll(options = {}) {
      return store.map((u) => {
        if (!options.attributes) return { ...u };
        const picked = {};
        for (const attr of options.attributes) {
          picked[attr] = u[attr];
        }
        return picked;
      });
    },
    async create(data) {
      const now = new Date().toISOString();
      const record = {
        id: crypto.randomUUID(),
        ...data,
        created_at: now,
        updated_at: now,
      };
      store.push(record);
      return { ...record };
    },
  };
}

test('Phase 1 Auth, Refresh, Inactive User & RBAC Suite', async (t) => {
  const userModel = createInMemoryUserModel();
  const app = createApp({ userModel });
  const request = (_app) => createTestClient(app);

  let studentToken = '';
  let studentCookie = '';
  let studentId = '';

  await t.test('1. Health endpoint returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  await t.test('2. Register forces STUDENT role, hashes password, hides password_hash, sets HttpOnly cookie', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Amina Rahman',
      email: 'Amina@University.edu',
      password: 'Password123!',
      student_or_staff_id: 'STU-1001',
      role: 'ADMIN', // Attempted privilege escalation
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.role, 'STUDENT');
    assert.equal(res.body.data.user.email, 'amina@university.edu');
    assert.equal(res.body.data.user.password_hash, undefined);
    assert.ok(res.body.data.accessToken);

    const setCookie = res.headers['set-cookie'];
    assert.ok(Array.isArray(setCookie) && setCookie.length > 0);
    assert.match(setCookie[0], /refreshToken=/);
    assert.match(setCookie[0], /HttpOnly/);

    const stored = userModel._store[0];
    assert.ok(stored.password_hash.startsWith('$2'));
    assert.notEqual(stored.password_hash, 'Password123!');

    studentToken = res.body.data.accessToken;
    studentCookie = setCookie[0].split(';')[0];
    studentId = res.body.data.user.id;
  });

  await t.test('3. Register rejects duplicate email (409) and invalid payload (400)', async () => {
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Other User',
      email: 'amina@university.edu',
      password: 'Password123!',
      student_or_staff_id: 'STU-9999',
    });
    assert.equal(dupRes.status, 409);

    const badRes = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
      student_or_staff_id: '',
    });
    assert.equal(badRes.status, 400);
    assert.ok(badRes.body.errors.email);
    assert.ok(badRes.body.errors.password);
  });

  await t.test('4. Login rejects wrong password (401) and succeeds with valid password', async () => {
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'amina@university.edu',
      password: 'WrongPassword',
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'amina@university.edu',
      password: 'Password123!',
    });
    assert.equal(goodLogin.status, 200);
    assert.equal(goodLogin.body.data.user.password_hash, undefined);
    assert.ok(goodLogin.body.data.accessToken);
    studentToken = goodLogin.body.data.accessToken;
    studentCookie = goodLogin.headers['set-cookie'][0].split(';')[0];
  });

  await t.test('5. Refresh token rotates/issues access token and rejects missing/tampered cookies', async () => {
    const missingRes = await request(app).post('/api/auth/refresh');
    assert.equal(missingRes.status, 401);

    const badRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', ['refreshToken=tampered.jwt.token']);
    assert.equal(badRes.status, 401);

    const okRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [studentCookie]);
    assert.equal(okRes.status, 200);
    assert.ok(okRes.body.data.accessToken);
    assert.equal(okRes.body.data.user.id, studentId);
    studentToken = okRes.body.data.accessToken;
    studentCookie = okRes.headers['set-cookie'][0].split(';')[0];
  });

  await t.test('6. Authenticate rejects missing, invalid, and expired JWT tokens with 401', async () => {
    const noHeader = await request(app).get('/api/auth/me');
    assert.equal(noHeader.status, 401);

    const badToken = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.token.here');
    assert.equal(badToken.status, 401);

    const expiredToken = jwt.sign(
      { sub: studentId, role: 'STUDENT' },
      env.jwt.accessSecret,
      { expiresIn: -10 }
    );
    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    assert.equal(expiredRes.status, 401);

    const validRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(validRes.status, 200);
    assert.equal(validRes.body.data.user.email, 'amina@university.edu');
  });

  await t.test('7. Inactive users are rejected with 401 on login, refresh, and authenticated routes', async () => {
    userModel._store[0].is_active = false;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(meRes.status, 401);
    assert.equal(meRes.body.message, 'Account is inactive or not found');

    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [studentCookie]);
    assert.equal(refreshRes.status, 401);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'amina@university.edu',
      password: 'Password123!',
    });
    assert.equal(loginRes.status, 401);
    assert.equal(loginRes.body.message, 'Account is inactive or not found');

    userModel._store[0].is_active = true;
  });

  await t.test('8. RBAC authorize middleware enforces 403 for STUDENT/STAFF and 200 for ADMIN on GET /api/users', async () => {
    const studentRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(studentRes.status, 403);
    assert.deepEqual(studentRes.body, {
      success: false,
      message: 'Forbidden: insufficient permissions',
    });

    const staffHash = await bcrypt.hash('StaffPass123!', 10);
    const staffUser = await userModel.create({
      name: 'Dr. Karim',
      email: 'karim@university.edu',
      password_hash: staffHash,
      role: 'STAFF',
      student_or_staff_id: 'STF-2001',
      is_active: true,
    });
    const staffLogin = await request(app).post('/api/auth/login').send({
      email: 'karim@university.edu',
      password: 'StaffPass123!',
    });
    assert.equal(staffLogin.status, 200);
    const staffRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${staffLogin.body.data.accessToken}`);
    assert.equal(staffRes.status, 403);
    assert.equal(staffUser.role, 'STAFF');

    const adminHash = await bcrypt.hash('AdminPass123!', 10);
    await userModel.create({
      name: 'Admin User',
      email: 'admin@university.edu',
      password_hash: adminHash,
      role: 'ADMIN',
      student_or_staff_id: 'ADM-0001',
      is_active: true,
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@university.edu',
      password: 'AdminPass123!',
    });
    assert.equal(adminLogin.status, 200);

    const adminUsersRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminLogin.body.data.accessToken}`);
    assert.equal(adminUsersRes.status, 200);
    assert.equal(adminUsersRes.body.data.users.length, 3);
    for (const u of adminUsersRes.body.data.users) {
      assert.equal(u.password_hash, undefined);
    }
  });

  await t.test('9. Logout clears refreshToken cookie', async () => {
    const logoutRes = await request(app).post('/api/auth/logout');
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.body.success, true);
    const cookies = logoutRes.headers['set-cookie'];
    assert.ok(Array.isArray(cookies) && cookies.length > 0);
    assert.match(cookies[0], /refreshToken=;/);
  });
});
