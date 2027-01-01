pipeline {
    agent any

    tools {
        maven 'Maven3'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Verify Tools') {
            steps {
                sh 'java -version'
                sh 'mvn -version'
            }
        }

        stage('Build Auth Service') {
            steps {
                dir('ShopEase-Backend/auth-service') {
                    sh 'mvn clean package -DskipTests'
                }
            }
        }
    }

    post {
        success {
            echo 'ShopEase Auth Service Build SUCCESS!'
        }

        failure {
            echo 'ShopEase Auth Service Build FAILED!'
        }
    }
}