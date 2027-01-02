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
        stage('docker build all service'){
            steps{
                script{
                    def services = [
                        'api-gateway',
                        'auth-service',
                        'cart-service',
                        'category-service',
                        'inventory-service',
                        'order-service',
                        'product-service'

                    ]

                    def images =[
                        'shopease-api',
                        'shopease-auth',
                        'shopease-cart',
                        'shopease-category',
                        'shopease-inventory',
                        'shopease-order',
                        'shopease-product'

                    ]
                    for(int i=0; i < services.size(); i++)
                    {
                        dir("ShopEase-Backend/${services[i]}")
                        {
                            echo "Building Docker image: ${images[i]} "
                            sh "docker build -t ${images[i]}:ci ."
                        }
                    }
                }
                
            }
        }
        stage('Build Frontend Docker Image') {
            steps {
                dir('ShopEase-Frontend') {
                    echo 'Building ShopEase React Frontend Docker Image'

                    sh 'docker build -t shopease-frontend:ci .'
                }
            }
        }
                stage('Docker Compose Deploy') {
            steps {
                dir('ShopEase-Backend') {
                   withCredentials([
                    string(
                    credentialsId: 'shopease-jwt-secret',
                    variable: 'JWT_SECRET'
                ),
                string(
                    credentialsId: 'shopease-internal-key',
                    variable: 'INTERNAL_SERVICE_KEY'
                )
                   ])
                   {
                echo 'Validating Docker Compose configuration'

                sh 'docker compose config --quiet'

                echo 'Deploying ShopEase containers'

                sh 'docker compose up -d --build'
            }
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
