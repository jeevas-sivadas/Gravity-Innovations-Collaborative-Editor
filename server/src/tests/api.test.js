const request = require('supertest');
const app = require('../server'); // Export Express app separately in server.js for testing
const mongoose = require('mongoose');

let token;

beforeAll(async () => {
  // Connect to test DB or mock, optionally clear collections
  await mongoose.connect(process.env.MONGO_URI_TEST || process.env.MONGO_URI);
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Auth APIs', () => {
  it('should register user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'testuser',
      email: 'test@example.com',
      password: 'testpass',
    });
    expect(res.statusCode).toBe(201);
  });

  it('should login user and return token', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'testpass',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });
});

describe('Document APIs', () => {
  let docId;
  
  it('should create document', async () => {
    const res = await request(app)
      .post('/api/docs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'My Doc' });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
    docId = res.body._id;
  });

  it('should get all documents', async () => {
    const res = await request(app)
      .get('/api/docs')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should update document', async () => {
    const res = await request(app)
      .put(`/api/docs/${docId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated Doc' });
    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe('Updated Doc');
  });

  it('should delete document', async () => {
    const res = await request(app)
      .delete(`/api/docs/${docId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(204);
  });
});
