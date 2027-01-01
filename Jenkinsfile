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

        stage('Build Microservices') {
            steps {
                script {
                    def services = [
                        'auth-service',
                        'product-service',
                        'cart-service',
                        'order-service',
                        'inventory-service',
                        'category-service',
                        'api-gateway'
                    ]

                    for (service in services) {
                        dir("ShopEase-Backend/${service}") {
                            echo "Building ${service}"
                            sh 'mvn clean package -DskipTests'
                        }
                    }
                }
            }
        }
        stage('docker build auth service'){
            steps{
                dir('ShopEase-Backend/auth-service'){
                    sh 'docker build -t shopease-auth:ci .'
                }
                
            }
        }
    }

    post {
        success {
            echo 'All ShopEase Microservices Build SUCCESS!'
        }

        failure {
            echo 'ShopEase Microservices Build FAILED!'
        }
    }
}
