const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('./app');

test('GET /health returns 200 and status OK', { timeout: 10000 }, async (t) => {
    const server = app.listen(0, '127.0.0.1');

    t.after(() => new Promise((resolve) => server.close(resolve)));

    await once(server, 'listening');

    const port = server.address().port;

    const response = await fetch(`http://127.0.0.1:${port}/health`, { signal: AbortSignal.timeout(5000)});

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'OK' });
})