pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Verify Project') {
            steps {
                echo 'ShopEase GitHub checkout successful!'
                sh 'ls -la'
            }
        }
    }

    post {
        success {
            echo 'ShopEase Jenkins Pipeline SUCCESS!'
        }

        failure {
            echo 'ShopEase Jenkins Pipeline FAILED!'
        }
    }
}