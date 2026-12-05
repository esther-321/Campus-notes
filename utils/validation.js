// Check that all registration fields are provided
function hasRegistrationFields({ fullName, email, password }) {
    return Boolean(fullName && email && password);
}

// Check that the password has at least 6 characters
function isPasswordLongEnough(password) {
    return typeof password === 'string' && password.length >= 6;
}

// Remove extra spaces and convert email to lowercase
function normalizeEmail(email) {
    return email.trim().toLowerCase();
}

// Make these functions available for the application and tests
module.exports = {
    hasRegistrationFields,
    isPasswordLongEnough,
    normalizeEmail
};