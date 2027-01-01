# AgriSage Java (Spring Boot 3) + MySQL 8 Backend Companion

This folder provides a production-structured Java 21 / Spring Boot 3 REST backend and MySQL 8.0 schema for external deployment.

> Note: AI Studio's hosted preview runs on Node.js (`server.ts`) and Firebase Firestore (since this project exceeded the Cloud SQL quota limit of 2 apps per project). Deploy this companion backend when hosting on your own Java + MySQL infrastructure.

## Quick Start

1. Load the schema and seed data into MySQL 8:
   ```bash
   mysql -u root -p < ../mysql/schema_and_seed.sql
   ```
2. Export your MySQL credentials (never commit secrets):
   ```bash
   export MYSQL_URL="jdbc:mysql://localhost:3306/agrisage"
   export MYSQL_USERNAME="your_db_user"
   export MYSQL_PASSWORD="your_db_password"
   export GEMINI_API_KEY="your_gemini_api_key"
   ```
3. Run the Spring Boot server:
   ```bash
   mvn spring-boot:run
   ```
4. Before exposing publicly, add Spring Security / JWT (or Firebase Admin ID token verification) so all protected routes verify caller ownership server-side, and replace the placeholder BCrypt hashes in `users`.
