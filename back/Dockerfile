
# ==========================================
# ETAPA 1: COMPILAÇÃO
# ==========================================
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

# Copia as dependências e o código
COPY pom.xml .
COPY src ./src

# Compila e gera o JAR
RUN mvn clean package -DskipTests

# ==========================================
# ETAPA 2: EXECUÇÃO
# ==========================================
# A imagem final usa apenas o JRE e recebe o JAR, sem carregar ferramentas de build.
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /app/target/back-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
