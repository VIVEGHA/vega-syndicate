import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { seedInitialData } from '../src/seed/seedData.js';

let mongod;
let app;
let adminToken;
let userToken;
let createdProductId;

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_vega_syndicate';
  mongod = await MongoMemoryServer.create({
    binary: { version: process.env.MONGOMS_VERSION || '6.0.14' }
  });
  await mongoose.connect(mongod.getUri('vega_syndicate_test'));
  await seedInitialData({ forceIfEmpty: false });
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('health endpoint responds ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
});

test('user and admin logins are separated cleanly', async () => {
  // Admin cannot log into customer login endpoint
  const wrongPortal = await request(app).post('/api/auth/login').send({
    email: 'admin@vegasyndicate.com',
    password: 'Admin@12345'
  });
  assert.equal(wrongPortal.status, 403);

  // Customer cannot log into admin login endpoint
  const customerIntoAdmin = await request(app).post('/api/auth/admin/login').send({
    email: 'customer@vegasyndicate.com',
    password: 'Customer@123'
  });
  assert.equal(customerIntoAdmin.status, 403);

  const userRes = await request(app).post('/api/auth/login').send({
    email: 'customer@vegasyndicate.com',
    password: 'Customer@123'
  });
  assert.equal(userRes.status, 200);
  assert.ok(userRes.body.token);
  userToken = userRes.body.token;

  const adminRes = await request(app).post('/api/auth/admin/login').send({
    email: 'admin@vegasyndicate.com',
    password: 'Admin@12345'
  });
  assert.equal(adminRes.status, 200);
  assert.ok(adminRes.body.token);
  adminToken = adminRes.body.token;
});

test('products filter by category, price range, search name, and offersOnly', async () => {
  const allRes = await request(app).get('/api/products');
  assert.equal(allRes.status, 200);
  assert.ok(allRes.body.products.length >= 10);

  const catRes = await request(app)
    .get('/api/products')
    .query({ category: 'Motors & Stands' });
  assert.equal(catRes.status, 200);
  assert.ok(catRes.body.products.every((p) => p.category === 'Motors & Stands'));

  const priceRes = await request(app)
    .get('/api/products')
    .query({ minPrice: 1000, maxPrice: 10000 });
  assert.equal(priceRes.status, 200);
  assert.ok(
    priceRes.body.products.every((p) => p.finalPrice >= 1000 && p.finalPrice <= 10000)
  );

  const searchRes = await request(app).get('/api/products').query({ search: 'Overlock' });
  assert.equal(searchRes.status, 200);
  assert.ok(searchRes.body.products.length >= 1);

  const offersRes = await request(app).get('/api/products').query({ offersOnly: 'true' });
  assert.equal(offersRes.status, 200);
  assert.ok(offersRes.body.products.every((p) => p.discount > 0));
});

test('admin can create product, add branch, and monitor monthly & product-wise enquiries', async () => {
  const prodRes = await request(app)
    .post('/api/products')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name: 'VegaTest Heavy Bar-Tack Machine',
      sku: 'VS-BT-430',
      category: 'Industrial Sewing Machines',
      price: 60000,
      discount: 10,
      description: 'Automated bar-tack machine for denim belt loops.',
      imageUrl: '/images/products/industrial-lockstitch.svg',
      isFeatured: true,
      inStock: true
    });
  assert.equal(prodRes.status, 201);
  createdProductId = prodRes.body.product._id;
  assert.equal(prodRes.body.product.finalPrice, 54000);

  // Add a new expansion branch
  const branchRes = await request(app)
    .post('/api/branches')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name: 'Vega Syndicate - Bengaluru Expansion Hub',
      addressLine: '88 Bommasandra Industrial Area',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560099',
      phone: '+91 98765 99999',
      isActive: true
    });
  assert.equal(branchRes.status, 201);

  const publicBranches = await request(app).get('/api/branches');
  assert.equal(publicBranches.status, 200);
  assert.ok(
    publicBranches.body.branches.some((b) => b.name.includes('Bengaluru Expansion Hub'))
  );

  // Customer submits enquiry for the newly created product
  const enqRes = await request(app)
    .post('/api/enquiries')
    .set('Authorization', `Bearer ${userToken}`)
    .send({
      customerName: 'Aarav Textiles',
      phone: '+91 98200 11223',
      productId: createdProductId,
      channel: 'whatsapp',
      message: 'Need 2 units for our denim line.'
    });
  assert.equal(enqRes.status, 201);

  const analyticsRes = await request(app)
    .get('/api/enquiries/analytics')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(analyticsRes.status, 200);
  assert.equal(analyticsRes.body.monthlySeries.length, 12);
  const trackedProd = analyticsRes.body.productEnquiryBreakdown.find(
    (p) => p.productId === createdProductId
  );
  assert.ok(trackedProd);
  assert.equal(trackedProd.totalEnquiries, 1);
  assert.equal(trackedProd.monthEnquiries, 1);
});

test('customer can add and read reviews', async () => {
  const postRev = await request(app).post('/api/reviews').send({
    customerName: 'Shree Garments',
    city: 'Erode',
    rating: 5,
    comment: 'Excellent spare parts support and fast WhatsApp response.'
  });
  assert.equal(postRev.status, 201);

  const listRev = await request(app).get('/api/reviews');
  assert.equal(listRev.status, 200);
  assert.ok(listRev.body.reviews.some((r) => r.customerName === 'Shree Garments'));
  assert.ok(listRev.body.summary.averageRating > 0);
});
