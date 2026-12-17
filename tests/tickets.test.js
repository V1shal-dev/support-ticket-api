const { app, request, createUserAndLogin, createAdminAndLogin, bearer } = require('./helpers');

const newTicket = { title: 'App crashes', description: 'The app crashes when I open my profile.' };

describe('Tickets', () => {
  test('user creates a ticket (status OPEN) and lists only their own', async () => {
    const a = await createUserAndLogin();
    const b = await createUserAndLogin();

    const created = await request(app).post('/api/v1/tickets').set(bearer(a.token)).send(newTicket);
    expect(created.status).toBe(201);
    expect(created.body.data.ticket.status).toBe('OPEN');
    expect(created.body.data.ticket.userId).toBe(a.user.id);

    await request(app).post('/api/v1/tickets').set(bearer(b.token)).send(newTicket);

    const list = await request(app).get('/api/v1/tickets').set(bearer(a.token));
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBe(1);
    expect(list.body.meta).toMatchObject({ page: 1, limit: 10, total: 1, totalPages: 1 });
  });

  test('cross-user ticket access is denied (403)', async () => {
    const owner = await createUserAndLogin();
    const other = await createUserAndLogin();
    const created = await request(app).post('/api/v1/tickets').set(bearer(owner.token)).send(newTicket);
    const id = created.body.data.ticket.id;

    const denied = await request(app).get(`/api/v1/tickets/${id}`).set(bearer(other.token));
    expect(denied.status).toBe(403);
    expect(denied.body.error.code).toBe('FORBIDDEN');

    const ok = await request(app).get(`/api/v1/tickets/${id}`).set(bearer(owner.token));
    expect(ok.status).toBe(200);
  });

  test('unauthenticated ticket requests are rejected', async () => {
    const res = await request(app).get('/api/v1/tickets');
    expect(res.status).toBe(401);
  });

  test('admin sees all tickets, filters by status and paginates', async () => {
    const admin = await createAdminAndLogin();
    const user = await createUserAndLogin();
    for (let i = 0; i < 3; i++) {
      await request(app).post('/api/v1/tickets').set(bearer(user.token)).send(newTicket);
    }
    const page = await request(app).get('/api/v1/tickets?limit=2&page=1&status=OPEN').set(bearer(admin.token));
    expect(page.status).toBe(200);
    expect(page.body.data.length).toBe(2);
    expect(page.body.meta.total).toBeGreaterThanOrEqual(3);

    const bad = await request(app).get('/api/v1/tickets?limit=500').set(bearer(admin.token));
    expect(bad.status).toBe(422);
  });

  test('normal user cannot change ticket status (403)', async () => {
    const user = await createUserAndLogin();
    const created = await request(app).post('/api/v1/tickets').set(bearer(user.token)).send(newTicket);
    const res = await request(app)
      .patch(`/api/v1/tickets/${created.body.data.ticket.id}/status`)
      .set(bearer(user.token))
      .send({ status: 'IN_PROGRESS' });
    expect(res.status).toBe(403);
  });

  test('admin updates status through valid transitions and invalid ones are rejected', async () => {
    const admin = await createAdminAndLogin();
    const user = await createUserAndLogin();
    const created = await request(app).post('/api/v1/tickets').set(bearer(user.token)).send(newTicket);
    const url = `/api/v1/tickets/${created.body.data.ticket.id}/status`;

    // Invalid: skipping IN_PROGRESS
    const skip = await request(app).patch(url).set(bearer(admin.token)).send({ status: 'RESOLVED' });
    expect(skip.status).toBe(422);
    expect(skip.body.error.code).toBe('INVALID_STATUS_TRANSITION');

    // Valid: OPEN -> IN_PROGRESS -> RESOLVED
    const step1 = await request(app).patch(url).set(bearer(admin.token)).send({ status: 'IN_PROGRESS' });
    expect(step1.status).toBe(200);
    expect(step1.body.data.ticket.status).toBe('IN_PROGRESS');
    const step2 = await request(app).patch(url).set(bearer(admin.token)).send({ status: 'RESOLVED' });
    expect(step2.body.data.ticket.status).toBe('RESOLVED');

    // Invalid: going backwards
    const back = await request(app).patch(url).set(bearer(admin.token)).send({ status: 'OPEN' });
    expect(back.status).toBe(422);

    // Unknown status value
    const unknown = await request(app).patch(url).set(bearer(admin.token)).send({ status: 'CLOSED' });
    expect(unknown.status).toBe(422);
  });

  test('missing ticket returns 404 and unknown route returns JSON 404', async () => {
    const admin = await createAdminAndLogin();
    const res = await request(app).get('/api/v1/tickets/99999').set(bearer(admin.token));
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TICKET_NOT_FOUND');

    const route = await request(app).get('/api/v1/nothing');
    expect(route.status).toBe(404);
    expect(route.body.error.code).toBe('ROUTE_NOT_FOUND');
  });
});
