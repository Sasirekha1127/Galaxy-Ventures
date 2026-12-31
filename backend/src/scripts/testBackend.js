const assert = require('assert');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const http = require('http');
const path = require('path');
const env = require('../config/env');
const { pool } = require('../config/db');
const app = require('../app');

// Valid minimal 1x1 transparent PNG
const SAMPLE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

async function request(baseUrl, method, urlPath, { body, token, headers = {} } = {}) {
  const reqHeaders = { ...headers };
  if (token) reqHeaders.Authorization = `Bearer ${token}`;
  let payload;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    reqHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: reqHeaders,
    body: payload,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, headers: res.headers, data };
}

async function runTests() {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const api = env.apiPrefix;

  const testEmail = `__test_admin_${Date.now()}@galaxyventures.local`;
  const testPass = 'TestPass#12345';
  const testPass2 = 'NewTestPass#6789';
  let tempAdminId = null;
  let uploadedMediaId = null;
  let uploadedFilePath = null;

  const results = [];
  const record = (name, ok, detail = '') => {
    results.push({ name, ok, detail });
    if (!ok) throw new Error(`Test failed [${name}]: ${detail}`);
  };

  try {
    // 1. Health & MySQL
    const health = await request(baseUrl, 'GET', `${api}/health`);
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.data.database, 'connected');
    record('Health & MySQL connectivity', true, '200 OK');

    // 2. Unauthorized access blocks
    const unauthDash = await request(baseUrl, 'GET', `${api}/admin/dashboard`);
    assert.strictEqual(unauthDash.status, 401);
    const badTokenDash = await request(baseUrl, 'GET', `${api}/admin/dashboard`, { token: 'invalid.jwt.token' });
    assert.strictEqual(badTokenDash.status, 401);
    record('Unauthorized admin protection', true, '401 on missing & invalid JWT');

    // 3. Authentication flow using isolated temp admin
    const hash = await bcrypt.hash(testPass, 10);
    const [admIns] = await pool.query(
      'INSERT INTO admins (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)',
      ['Temp Test Admin', testEmail, hash, 'super_admin'],
    );
    tempAdminId = admIns.insertId;

    const badLogin = await request(baseUrl, 'POST', `${api}/auth/login`, {
      body: { email: testEmail, password: 'wrong-password' },
    });
    assert.strictEqual(badLogin.status, 401);

    const loginRes = await request(baseUrl, 'POST', `${api}/auth/login`, {
      body: { email: testEmail, password: testPass },
    });
    assert.strictEqual(loginRes.status, 200);
    assert.ok(loginRes.data.data.token);
    assert.strictEqual(loginRes.data.data.admin.password_hash, undefined);
    let token = loginRes.data.data.token;

    const meRes = await request(baseUrl, 'GET', `${api}/auth/me`, { token });
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.data.data.email, testEmail);

    const chgRes = await request(baseUrl, 'PUT', `${api}/auth/password`, {
      token,
      body: { currentPassword: testPass, newPassword: testPass2 },
    });
    assert.strictEqual(chgRes.status, 200);

    const logoutRes = await request(baseUrl, 'POST', `${api}/auth/logout`, { token });
    assert.strictEqual(logoutRes.status, 200);
    const afterLogout = await request(baseUrl, 'GET', `${api}/auth/me`, { token });
    assert.strictEqual(afterLogout.status, 401);

    const reloginRes = await request(baseUrl, 'POST', `${api}/auth/login`, {
      body: { email: testEmail, password: testPass2 },
    });
    assert.strictEqual(reloginRes.status, 200);
    token = reloginRes.data.data.token;
    record('Admin Auth (login/me/password/logout)', true, 'JWT issued, verified & revoked on logout');

    // 4. Public APIs & SEO / Sitemap
    const publicGets = [
      `${api}/public/bootstrap`,
      `${api}/public/settings`,
      `${api}/public/navigation`,
      `${api}/public/socials`,
      `${api}/public/home`,
      `${api}/public/home/hero-slides`,
      `${api}/public/home/reveal-slides`,
      `${api}/public/home/how-it-works`,
      `${api}/public/home/why-choose-us`,
      `${api}/public/testimonials`,
      `${api}/public/about`,
      `${api}/public/about/mission-pillars`,
      `${api}/public/about/work-steps`,
      `${api}/public/services/overview`,
      `${api}/public/services/categories`,
      `${api}/public/services`,
      `${api}/public/services/legal-opinion`,
      `${api}/public/blogs/categories`,
      `${api}/public/blogs`,
      `${api}/public/blogs/why-every-owner-needs-written-legal-opinion`,
      `${api}/public/seo`,
      `${api}/public/seo/home`,
    ];
    for (const url of publicGets) {
      const r = await request(baseUrl, 'GET', url);
      assert.strictEqual(r.status, 200, `Expected 200 for ${url}, got ${r.status}`);
      assert.strictEqual(r.data.success, true);
    }
    const missingSvc = await request(baseUrl, 'GET', `${api}/public/services/no-such-slug-xyz`);
    assert.strictEqual(missingSvc.status, 404);
    const sitemapRes = await request(baseUrl, 'GET', '/sitemap.xml');
    assert.strictEqual(sitemapRes.status, 200);
    assert.ok(sitemapRes.data.includes('/services/legal-opinion'));
    assert.ok(sitemapRes.data.includes('/blogs/why-every-owner-needs-written-legal-opinion'));
    const robotsRes = await request(baseUrl, 'GET', '/robots.txt');
    assert.strictEqual(robotsRes.status, 200);
    assert.ok(robotsRes.data.includes('Sitemap:'));
    record('Public APIs, Sitemap & Robots', true, `${publicGets.length} endpoints + XML/TXT verified`);

    // 5. Enquiries (Validation, Submission, Admin Manage & Cleanup)
    const badContact = await request(baseUrl, 'POST', `${api}/public/enquiries/contact`, {
      body: { name: 'A', phone: '123', service: 'Others' },
    });
    assert.strictEqual(badContact.status, 422);

    const goodContact = await request(baseUrl, 'POST', `${api}/public/enquiries/contact`, {
      body: {
        name: 'Test Contact User',
        phone: '+91 9876543210',
        email: 'contact.test@example.com',
        service: 'Legal Opinion',
        message: 'Automated test enquiry',
      },
    });
    assert.strictEqual(goodContact.status, 201);
    const contactId = goodContact.data.data.id;
    assert.ok(goodContact.data.data.service_id);

    const patchContact = await request(baseUrl, 'PATCH', `${api}/admin/enquiries/contact/${contactId}`, {
      token,
      body: { status: 'in_review', adminNotes: 'Reviewed in test' },
    });
    assert.strictEqual(patchContact.status, 200);
    assert.strictEqual(patchContact.data.data.status, 'in_review');

    const delContact = await request(baseUrl, 'DELETE', `${api}/admin/enquiries/contact/${contactId}`, { token });
    assert.strictEqual(delContact.status, 200);

    const badQuote = await request(baseUrl, 'POST', `${api}/public/enquiries/quote`, {
      body: { name: 'Test User', phone: '9876543210', service: 'Legal Opinion' },
    });
    assert.strictEqual(badQuote.status, 422);

    const goodQuote = await request(baseUrl, 'POST', `${api}/public/enquiries/quote`, {
      body: {
        name: 'Test Quote User',
        phone: '9876543210',
        email: 'quote.test@example.com',
        service: 'Others',
        customService: 'Boundary Audit',
        district: 'sulur',
        city: 'Pollachi',
        message: 'Automated quote enquiry',
      },
    });
    assert.strictEqual(goodQuote.status, 201);
    const quoteId = goodQuote.data.data.id;

    const patchQuote = await request(baseUrl, 'PATCH', `${api}/admin/enquiries/quote/${quoteId}`, {
      token,
      body: { status: 'quoted', adminNotes: 'Quote prepared' },
    });
    assert.strictEqual(patchQuote.status, 200);
    const delQuote = await request(baseUrl, 'DELETE', `${api}/admin/enquiries/quote/${quoteId}`, { token });
    assert.strictEqual(delQuote.status, 200);
    record('Enquiry Submission & Admin Workflow', true, 'Validation 422 + contact & quote CRUD verified');

    // 6. Image Upload, SHA-256 Deduplication, Reference Lock & Safe Deletion
    const badForm = new FormData();
    badForm.append('folder', 'general');
    badForm.append('file', new Blob(['not an image'], { type: 'image/jpeg' }), 'fake.jpg');
    const badUpload = await request(baseUrl, 'POST', `${api}/admin/media/upload`, { token, body: badForm });
    assert.strictEqual(badUpload.status, 400);

    const travForm = new FormData();
    travForm.append('folder', '../../etc');
    travForm.append('file', new Blob([SAMPLE_PNG], { type: 'image/png' }), 'test.png');
    const travUpload = await request(baseUrl, 'POST', `${api}/admin/media/upload`, { token, body: travForm });
    assert.strictEqual(travUpload.status, 400);

    const form1 = new FormData();
    form1.append('folder', 'general');
    form1.append('file', new Blob([SAMPLE_PNG], { type: 'image/png' }), 'temp-test-pixel.png');
    const up1 = await request(baseUrl, 'POST', `${api}/admin/media/upload`, { token, body: form1 });
    assert.strictEqual(up1.status, 201);
    assert.strictEqual(up1.data.data.deduplicated, false);
    uploadedMediaId = up1.data.data.id;
    uploadedFilePath = up1.data.data.file_path;

    // Static file retrieval
    const staticRes = await request(baseUrl, 'GET', uploadedFilePath);
    assert.strictEqual(staticRes.status, 200);

    // Duplicate upload check
    const form2 = new FormData();
    form2.append('folder', 'general');
    form2.append('file', new Blob([SAMPLE_PNG], { type: 'image/png' }), 'temp-test-pixel-dup.png');
    const up2 = await request(baseUrl, 'POST', `${api}/admin/media/upload`, { token, body: form2 });
    assert.strictEqual(up2.status, 200);
    assert.strictEqual(up2.data.data.deduplicated, true);
    assert.strictEqual(up2.data.data.id, uploadedMediaId);

    // Reference protection + Blog CRUD
    const [blogCats] = await pool.query('SELECT id FROM blog_categories LIMIT 1');
    const catId = blogCats[0].id;
    const createBlog = await request(baseUrl, 'POST', `${api}/admin/blogs`, {
      token,
      body: {
        categoryId: catId,
        title: '__Temp Test Blog Article',
        excerpt: 'Temporary test excerpt',
        content: ['Paragraph one'],
        keyTakeaways: ['Takeaway one'],
        image: uploadedFilePath,
        isActive: false,
      },
    });
    assert.strictEqual(createBlog.status, 201);
    const tempBlogId = createBlog.data.data.id;

    // Deleting referenced media must fail with 409
    const delLockedMedia = await request(baseUrl, 'DELETE', `${api}/admin/media/${uploadedMediaId}`, { token });
    assert.strictEqual(delLockedMedia.status, 409);

    // Update & delete temp blog, then delete media cleanly
    const updBlog = await request(baseUrl, 'PUT', `${api}/admin/blogs/${tempBlogId}`, {
      token,
      body: { title: '__Temp Test Blog Article Updated' },
    });
    assert.strictEqual(updBlog.status, 200);
    const delBlog = await request(baseUrl, 'DELETE', `${api}/admin/blogs/${tempBlogId}`, { token });
    assert.strictEqual(delBlog.status, 200);

    const delMedia = await request(baseUrl, 'DELETE', `${api}/admin/media/${uploadedMediaId}`, { token });
    assert.strictEqual(delMedia.status, 200);
    const absUploaded = path.join(env.upload.rootDir, uploadedFilePath.replace(/^\/uploads\//, ''));
    assert.strictEqual(fs.existsSync(absUploaded), false);
    uploadedMediaId = null;
    record('Image Upload, Deduplication & Safe Delete', true, 'PNG signature, SHA-256 dedup, 409 ref lock & unlink verified');

    // 7. Admin CRUD on Services + Sub-resources, Testimonials, Navigation, Socials, Home/About items
    const createCat = await request(baseUrl, 'POST', `${api}/admin/service-categories`, {
      token,
      body: { name: '__Temp Test Category', sortOrder: 99, isActive: false },
    });
    assert.strictEqual(createCat.status, 201);
    const tempSvcCatId = createCat.data.data.id;

    const createSvc = await request(baseUrl, 'POST', `${api}/admin/services`, {
      token,
      body: {
        categoryId: tempSvcCatId,
        number: '99',
        title: '__Temp Test Service',
        description: 'Temp desc',
        overview: 'Temp overview',
        deliverables: ['Deliverable A'],
        idealFor: ['Audience A'],
        processSteps: [{ step: '01', title: 'Step 1', text: 'Desc 1' }],
        isActive: false,
      },
    });
    assert.strictEqual(createSvc.status, 201);
    const tempSvcId = createSvc.data.data.dbId;

    const addDeliv = await request(baseUrl, 'POST', `${api}/admin/services/${tempSvcId}/deliverables`, {
      token,
      body: { text: 'Deliverable B', sortOrder: 2 },
    });
    assert.strictEqual(addDeliv.status, 201);
    const delivId = addDeliv.data.data.id;
    await request(baseUrl, 'PUT', `${api}/admin/service-deliverables/${delivId}`, {
      token,
      body: { text: 'Deliverable B2' },
    });
    await request(baseUrl, 'DELETE', `${api}/admin/service-deliverables/${delivId}`, { token });

    const addAud = await request(baseUrl, 'POST', `${api}/admin/services/${tempSvcId}/ideal-audiences`, {
      token,
      body: { label: 'Audience B', sortOrder: 2 },
    });
    assert.strictEqual(addAud.status, 201);
    await request(baseUrl, 'DELETE', `${api}/admin/service-ideal-audiences/${addAud.data.data.id}`, { token });

    const addStep = await request(baseUrl, 'POST', `${api}/admin/services/${tempSvcId}/process-steps`, {
      token,
      body: { step: '02', title: 'Step 2', text: 'Desc 2', sortOrder: 2 },
    });
    assert.strictEqual(addStep.status, 201);
    await request(baseUrl, 'DELETE', `${api}/admin/service-process-steps/${addStep.data.data.id}`, { token });

    assert.strictEqual(
      (await request(baseUrl, 'DELETE', `${api}/admin/services/${tempSvcId}`, { token })).status,
      200,
    );
    assert.strictEqual(
      (await request(baseUrl, 'DELETE', `${api}/admin/service-categories/${tempSvcCatId}`, { token })).status,
      200,
    );

    // Testimonial CRUD
    const crTm = await request(baseUrl, 'POST', `${api}/admin/testimonials`, {
      token,
      body: { name: '__Temp Client', quote: 'Temp quote', isActive: false },
    });
    assert.strictEqual(crTm.status, 201);
    assert.strictEqual(
      (await request(baseUrl, 'DELETE', `${api}/admin/testimonials/${crTm.data.data.dbId}`, { token })).status,
      200,
    );

    // Dashboard & Settings Read
    const dash = await request(baseUrl, 'GET', `${api}/admin/dashboard`, { token });
    assert.strictEqual(dash.status, 200);
    assert.strictEqual(dash.data.data.counts.services.total, 9);
    assert.strictEqual(dash.data.data.counts.blogs.total, 6);
    const [[mediaRow]] = await pool.query('SELECT COUNT(*) AS total FROM media_files');
    assert.strictEqual(dash.data.data.counts.media.total, Number(mediaRow.total));

    const unknownRoute = await request(baseUrl, 'GET', `${api}/unknown-endpoint-404`);
    assert.strictEqual(unknownRoute.status, 404);
    record('Admin CRUD, Sub-Resources & Dashboard', true, 'Services/children, categories, blogs, testimonials & 404 verified');

    console.log('\nALL BACKEND TESTS PASSED:');
    console.table(results);
  } finally {
    if (uploadedMediaId) {
      await pool.query('DELETE FROM media_files WHERE id = ?', [uploadedMediaId]).catch(() => { });
    }
    if (tempAdminId) {
      await pool.query('DELETE FROM admins WHERE id = ?', [tempAdminId]).catch(() => { });
    }
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  }
}

runTests().catch((err) => {
  console.error('TEST SUITE FAILED:', err);
  process.exit(1);
});
