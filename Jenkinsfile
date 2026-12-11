pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timeout(time: 20, unit: 'MINUTES')
    }

    environment {
        IMAGE_NAME = 'jenkins-cicd-demo'
        CONTAINER_NAME = 'jenkins-cicd-demo'
    }

    triggers {
        pollSCM('H/5 * * * *')
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Build') {
            steps {
                bat 'docker build -t "%IMAGE_NAME%:%BUILD_NUMBER%" .'
            }
        }
        stage('Test') {
            steps {
                bat 'docker run --rm "%IMAGE_NAME%:%BUILD_NUMBER%" npm test'
            }
        }
        stage('Deploy') {
            steps {
                script {
                    def containerNames = bat(
                        script: '@docker ps -a --format "{{.Names}}"',
                        returnStdout: true
                    ).trim().readLines()

                    if (containerNames.contains(env.CONTAINER_NAME)) {
                        bat 'docker rm -f "%CONTAINER_NAME%"'
                    }
                }
                bat 'docker run -d --name "%CONTAINER_NAME%" -p 127.0.0.1:3000:3000 "%IMAGE_NAME%:%BUILD_NUMBER%"'
            }
        }
    }

    post {
        success {
            echo 'Build, test, and container launch completed.'
        }
        failure {
            echo 'Pipeline failed. Check Console output.'
        }
    }
}