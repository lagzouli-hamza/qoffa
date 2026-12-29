# 1. Interface React
FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2. API Spring Boot, qui sert aussi l'interface
FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /app
COPY backend/pom.xml ./
RUN mvn -B -ntp dependency:go-offline
COPY backend/src ./src
COPY --from=frontend /app/dist ./src/main/resources/static
RUN mvn -B -ntp package -DskipTests

# 3. Image finale, sans les outils de construction
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=backend /app/target/qoffa.jar ./qoffa.jar
USER 1000
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "qoffa.jar"]
