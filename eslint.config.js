const security = require('eslint-plugin-security');

module.exports = [
    {
        files: ['**/*.js'],

        ignores: [
            'node_modules/**',
            'tests/**'
        ],

        plugins: {
            security
        },

        rules: {
            ...security.configs.recommended.rules
        }
    }
];