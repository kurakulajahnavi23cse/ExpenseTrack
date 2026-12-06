// ExpenseTrack CI/CD pipeline (declarative).
// Flow: Checkout -> Maven build + tests -> Docker images -> Deploy with Compose -> Health check
pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    // Checks GitHub for new commits about every 5 minutes (no public webhook URL needed).
    triggers {
        pollSCM('H/5 * * * *')
    }

    environment {
        // Same project name as a manual "docker compose up", so Jenkins updates the same containers.
        COMPOSE_PROJECT_NAME = 'expensetrack'
        // Passwords come from Jenkins Credentials (never written in this file). Jenkins masks them in logs.
        MYSQL_ROOT_PASSWORD = credentials('mysql-root-password')
        MYSQL_PASSWORD      = credentials('mysql-password')
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                sh 'git log -1 --oneline'
            }
        }

        stage('Maven Build and Test') {
            steps {
                dir('backend') {
                    // Compiles, runs the unit tests and produces target/expensetrack.jar
                    sh 'mvn -B clean package'
                }
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'backend/target/surefire-reports/*.xml'
                }
                success {
                    archiveArtifacts artifacts: 'backend/target/expensetrack.jar', fingerprint: true
                }
            }
        }

        stage('Docker Build') {
            steps {
                sh 'docker compose build'
                // Also tag the images with the Jenkins build number so each build is traceable.
                sh 'docker tag expensetrack-backend:1.0 expensetrack-backend:${BUILD_NUMBER}'
                sh 'docker tag expensetrack-frontend:1.0 expensetrack-frontend:${BUILD_NUMBER}'
            }
        }

        stage('Deploy') {
            steps {
                sh 'docker compose up -d'
                sh 'docker compose ps'
            }
        }

        stage('Health Check') {
            steps {
                sh '''
                    for i in $(seq 1 30); do
                      if curl -fs http://host.docker.internal:8080/actuator/health | grep -q '"status":"UP"'; then
                        echo "Backend is UP"
                        exit 0
                      fi
                      echo "Waiting for backend ($i/30)..."
                      sleep 5
                    done
                    echo "Backend did not become healthy"
                    docker compose logs --tail=50 backend
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'Pipeline finished. App is running at http://localhost:3000'
        }
        failure {
            echo 'Pipeline failed. Open "Console Output" to see which stage broke.'
        }
    }
}
