pipeline {
  agent any

  environment {
    DOCKERHUB_USER  = 'fawwadsiddiqui'
    IMAGE_NAME      = 'frontend-app'
    CONTAINER_NAME  = 'frontend-live'
    HOST_PORT       = '8085'
    DOCKERHUB_CREDS = 'dockerhub-creds'
  }

  stages {
    stage('Checkout') {
      steps {
        git branch: 'main',
            url: 'https://github.com/fadii14/cloud-frontend-cicd.git'
      }
    }

    stage('Test & Quality Gate') {
      steps {
        sh '''
          if ! command -v node >/dev/null 2>&1; then
            echo "Node not found in Jenkins container; using node:20-alpine container"
            docker run --rm \
              -v jenkins_home:/var/jenkins_home \
              -w "${WORKSPACE}" \
              node:20-alpine sh -c "npm ci && npm test"
          else
            npm ci && npm test
          fi
        '''
      }
    }

    stage('Build Image') {
      steps {
        sh """
          docker build -t ${DOCKERHUB_USER}/${IMAGE_NAME}:${BUILD_NUMBER} \
                       -t ${DOCKERHUB_USER}/${IMAGE_NAME}:latest .
        """
      }
    }

    stage('Push to Docker Hub') {
      steps {
        withCredentials([usernamePassword(
          credentialsId: "${DOCKERHUB_CREDS}",
          usernameVariable: 'DH_USER',
          passwordVariable: 'DH_PASS'
        )]) {
          sh """
            echo "\$DH_PASS" | docker login -u "\$DH_USER" --password-stdin
            docker push ${DOCKERHUB_USER}/${IMAGE_NAME}:${BUILD_NUMBER}
            docker push ${DOCKERHUB_USER}/${IMAGE_NAME}:latest
          """
        }
      }
    }

    stage('Deploy Container') {
      steps {
        sh """
          docker rm -f ${CONTAINER_NAME} || true
          docker pull ${DOCKERHUB_USER}/${IMAGE_NAME}:latest
          docker run -d --name ${CONTAINER_NAME} --restart unless-stopped \
            -p ${HOST_PORT}:80 \
            ${DOCKERHUB_USER}/${IMAGE_NAME}:latest
        """
      }
    }
  }

  post {
    always {
      junit testResults: 'test-results/junit.xml', allowEmptyResults: true
      sh 'docker logout || true'
    }
  }
}