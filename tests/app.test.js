// Set test environment before loading the application
process.env.NODE_ENV = 'test';
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');

const app = require('../server');


let server;
let baseUrl;

// Start the application on a temporary port
before(async () => {
    server = app.listen(0, '127.0.0.1');

    await new Promise((resolve) => {
        server.once('listening', resolve);
    });

    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// Close the test server after all tests finish
after(async () => {
    if (server) {
        await new Promise((resolve) => {
            server.close(resolve);
        });
    }
});
// Test that unauthenticated students cannot access their session
test('Unauthenticated student should not access the session', async () => {
    const response = await fetch(`${baseUrl}/api/auth/me`);
    const data = await response.json();

    assert.equal(response.status, 401);
    assert.equal(data.message, 'You are not logged in.');
});

// Test that unauthenticated students cannot access notes
test('Unauthenticated student should not access notes', async () => {
    const response = await fetch(`${baseUrl}/api/notes`);
    const data = await response.json();

    assert.equal(response.status, 401);
    assert.equal(data.message, 'Please log in first.');
});

// Test registration validation through the API
test('Registration should reject missing fields', async () => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            fullName: '',
            email: '',
            password: ''
        })
    });

    const data = await response.json();

    assert.equal(response.status, 400);
    assert.equal(data.message, 'Please fill in all fields.');
});

// Test login validation through the API
test('Login should reject missing fields', async () => {
    const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: '',
            password: ''
        })
    });

    const data = await response.json();

    assert.equal(response.status, 400);
    assert.equal(data.message, 'Please enter email and password.');
});
