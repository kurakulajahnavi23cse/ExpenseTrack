# ---------- Stage 1: build the JAR with Maven ----------
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
# Copy pom.xml first so dependency downloads are cached between builds
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q package -DskipTests

# ---------- Stage 2: small runtime image ----------
FROM eclipse-temurin:17-jre
WORKDIR /app
# Run as a non-root user (security)
RUN useradd --system --no-create-home appuser
COPY --from=build /app/target/expensetrack.jar app.jar
USER appuser
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
