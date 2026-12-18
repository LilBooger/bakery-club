# ---------- 1) Frontend bauen ----------
FROM node:22-alpine AS web
WORKDIR /src
COPY backend/src/main/resources/catalog.json backend/src/main/resources/catalog.json
COPY frontend/package*.json frontend/
RUN cd frontend && npm ci --no-audit --no-fund
COPY frontend frontend
RUN cd frontend && npm run build

# ---------- 2) Backend bauen, Frontend als statische Ressourcen einbetten ----------
FROM maven:3.9-eclipse-temurin-21 AS api
WORKDIR /src
COPY backend/pom.xml backend/
RUN cd backend && mvn -q -B dependency:go-offline
COPY backend backend
COPY --from=web /src/frontend/dist backend/src/main/resources/static
RUN cd backend && mvn -q -B package

# ---------- 3) Laufzeit: schlankes JRE, Non-Root, Read-only FS möglich ----------
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S app && adduser -S app -G app \
 && mkdir -p /var/lib/bakedclub/uploads && chown -R app:app /var/lib/bakedclub && chmod 700 /var/lib/bakedclub/uploads
USER app
WORKDIR /app
COPY --from=api /src/backend/target/bakedclub-backend-*.jar app.jar
ENV SPRING_PROFILES_ACTIVE=prod JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
