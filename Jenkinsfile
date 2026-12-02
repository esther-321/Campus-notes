
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {
        stage('Build') {
            steps {
                echo 'Starting Campus-notes Build Stage...'

                echo 'Checking Node.js version...'
                bat 'node --version'

                echo 'Checking npm version...'
                bat 'npm --version'

                echo 'Installing project dependencies...'
                bat 'npm ci'

                echo 'Checking application files...'
                bat 'if not exist server.js exit /b 1'
                bat 'if not exist package.json exit /b 1'
                bat 'if not exist routes exit /b 1'
                bat 'if not exist config exit /b 1'
                bat 'if not exist public exit /b 1'

                echo 'Validating JavaScript syntax...'
                bat 'node --check server.js'
                bat 'node --check routes/auth.js'
                bat 'node --check routes/notes.js'
                bat 'node --check config/db.js'

                echo 'Campus-notes Build Stage completed successfully!'
            }
        }
    }

    post {
        success {
            echo 'BUILD SUCCESSFUL!'
        }

        failure {
            echo 'BUILD FAILED. Please check the Console Output.'
        }
    }
}
