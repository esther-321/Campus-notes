
const { test } = require('node:test');
const assert = require('node:assert/strict');

const {
    hasRegistrationFields,
    isPasswordLongEnough,
    normalizeEmail
} = require('../utils/validation');

// Test registration fields
test('Registration should require all fields', () => {
    assert.equal(
        hasRegistrationFields({
            fullName: 'John Doe',
            email: 'john@example.com',
            password: '123456'
        }),
        true
    );

    assert.equal(
        hasRegistrationFields({
            fullName: '',
            email: 'john@example.com',
            password: '123456'
        }),
        false
    );
});

// Test password length
test('Password should contain at least 6 characters', () => {
    assert.equal(isPasswordLongEnough('123456'), true);
    assert.equal(isPasswordLongEnough('123'), false);
});

// Test email normalization
test('Email should be trimmed and converted to lowercase', () => {
    assert.equal(
        normalizeEmail('  JOHN@EXAMPLE.COM  '),
        'john@example.com'
    );
});
