
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {
        // STAGE 1: BUILD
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
                bat 'node --check utils/validation.js'

                echo 'Campus-notes Build Stage completed successfully!'
            }
        }

        // STAGE 2: AUTOMATED TESTING
        stage('Test') {
            steps {
                echo 'Starting automated tests...'

                bat 'npm test'

                echo 'All automated tests completed successfully!'
            }
        }

        // STAGE 3: STATIC APPLICATION SECURITY TESTING
        stage('SAST Security Scan') {
            steps {
                echo 'Starting SAST security scan...'

                bat 'npm run security'

                echo 'SAST security scan completed successfully!'
            }
        }

        // STAGE 4: CHECK DOCKER ACCESS
      

stage('Docker Environment Check') {
    steps {
        echo 'Checking Docker Engine through Docker Desktop pipe...'

        bat '"C:\\Users\\user\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe" --host npipe:////./pipe/dockerDesktopLinuxEngine version'

        echo 'Checking Docker Compose...'

        bat '"C:\\Users\\user\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker-compose.exe" version'

        echo 'Docker environment check completed successfully!'
    }
}

        // STAGE 5: DEPLOY APPLICATION
        stage('Deploy to Docker Compose') {
            steps {
                echo 'Starting Campus Notes deployment...'

                withCredentials([
                    string(credentialsId: 'db_password', variable: 'DB_PASSWORD'),
                    string(credentialsId: 'session_secret', variable: 'SESSION_SECRET')
                ]) {
                    bat '''
                        set DOCKER_HOST=npipe:////./pipe/dockerDesktopLinuxEngine
                        "C:\\Users\\user\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker-compose.exe" -p campus-notes up -d --build
                    '''
                }

                echo 'Campus Notes deployment completed!'
            }
        }



    }

    post {
        success {
            echo 'BUILD, TESTS, SAST AND DOCKER CHECK SUCCESSFUL!'
        }

        failure {
            echo 'PIPELINE FAILED. Please check the Console Output.'
        }
    }
}
