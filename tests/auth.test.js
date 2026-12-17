const { app, request, PASSWORD, createUserAndLogin, bearer } = require('./helpers');

describe('Authentication', () => {
  test('registers a user, logs in and reads /me (no password data)', async () => {
    const reg = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Jane', email: 'Jane@Test.com', password: PASSWORD });
    expect(reg.status).toBe(201);
    expect(reg.body.data.user.email).toBe('jane@test.com'); // lowercased
    expect(reg.body.data.user.password_hash).toBeUndefined();

    const login = await request(app).post('/api/v1/auth/login').send({ email: 'jane@test.com', password: PASSWORD });
    expect(login.status).toBe(200);
    expect(login.body.data.accessToken).toBeDefined();
    expect(login.body.data.expiresIn).toBeGreaterThan(0);

    const me = await request(app).get('/api/v1/me').set(bearer(login.body.data.accessToken));
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe('jane@test.com');
    expect(JSON.stringify(me.body)).not.toMatch(/password/i);
  });

  test('public registration can never create an admin', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Hacker', email: 'hacker@test.com', password: PASSWORD, role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('user');
  });

  test('rejects duplicate email with 409', async () => {
    const body = { name: 'Dup', email: 'dup@test.com', password: PASSWORD };
    await request(app).post('/api/v1/auth/register').send(body);
    const res = await request(app).post('/api/v1/auth/register').send(body);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_ALREADY_EXISTS');
  });

  test('two simultaneous registrations with the same email: one 201, one 409', async () => {
    const body = { name: 'Race', email: 'race@test.com', password: PASSWORD };
    const [a, b] = await Promise.all([
      request(app).post('/api/v1/auth/register').send(body),
      request(app).post('/api/v1/auth/register').send(body),
    ]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
  });

  test('rejects invalid input with 422', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({ name: 'A', email: 'bad', password: '123' });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.length).toBe(3);
  });

  test('wrong password returns 401 INVALID_CREDENTIALS', async () => {
    const { user } = await createUserAndLogin();
    const res = await request(app).post('/api/v1/auth/login').send({ email: user.email, password: 'WrongPass1' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  test('missing or invalid token returns 401', async () => {
    const noToken = await request(app).get('/api/v1/me');
    expect(noToken.status).toBe(401);
    expect(noToken.body.error.code).toBe('UNAUTHORIZED');

    const badToken = await request(app).get('/api/v1/me').set(bearer('not.a.token'));
    expect(badToken.status).toBe(401);
    expect(badToken.body.error.code).toBe('INVALID_TOKEN');
  });
});
