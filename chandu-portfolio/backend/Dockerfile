FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /site/backend
COPY shared /site/shared
COPY backend .
RUN mvn -B package
FROM eclipse-temurin:21-jre
WORKDIR /site/backend
COPY --from=build /site/backend/target/portfolio-1.0.jar /site/app.jar
COPY shared /site/shared
USER 10001
CMD ["java","-jar","/site/app.jar"]
