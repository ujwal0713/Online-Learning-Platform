# LearnHub - Online Learning Platform

LearnHub is a mini online learning platform built with Java Spring MVC, HTML, CSS, JavaScript, JDBC, and MySQL. Users can browse courses, enroll in courses, track lesson progress, watch course videos, and complete lessons. Admin users can manage the course catalogue.

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Java, Spring MVC / Spring Boot
- Data Handling: JDBC with MySQL
- Template Engine: Thymeleaf
- Video Integration: HTML5 video player

## Features

- Clean and responsive user interface
- Homepage with featured courses
- Course listing with search and filters
- Course detail page with curriculum and video player
- User signup and login
- Enroll button for adding courses to My Courses
- My Courses dashboard with enrolled courses and progress
- Lesson completion using checkboxes
- Progress tracking stored in MySQL
- Certificate download after course completion
- Admin panel for adding, editing, and deleting courses

## Admin Login

Admin account:

```text
Email: admin@learnhub.com
Password: admin123
```

Student users can be created from the signup page.

## Database Setup

Make sure MySQL is installed and running.

The app is configured to create and use a database named `learnhub`.

Default database settings are in:

```text
src/main/resources/application.properties
```

Current defaults:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/learnhub?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root
```

Update `spring.datasource.username` and `spring.datasource.password` if your local MySQL credentials are different.

Tables are created from:

```text
src/main/resources/schema.sql
```

Starter data is inserted from:

```text
src/main/resources/data.sql
```

## How To Run

From the project root, run:

```bash
mvn spring-boot:run
```

Then open:

```text
http://localhost:8080
```

## Build

To build the project:

```bash
mvn clean package
```

The packaged JAR will be inside:

```text
target/
```

## Project Structure

```text
src/main/java/com/learnhub
  api/          REST API controller
  controller/   Page controller for Thymeleaf view
  model/        Course, user session, and progress models
  repo/         JDBC repository layer
  service/      Business logic layer

src/main/resources
  static/css/   App styling
  static/js/    Frontend interactivity and API calls
  templates/    Thymeleaf HTML template
  schema.sql    MySQL table definitions
  data.sql      Starter records
```

## Main Pages

- `#/home` - Homepage
- `#/courses` - All courses
- `#/course/{id}` - Course detail and video player
- `#/my-courses` - Enrolled courses dashboard
- `#/signin` - Login
- `#/signup` - Signup
- `#/admin` - Admin course management

## Notes

- Authentication is implemented for the project scope.
- Course, enrollment, and progress data are stored through JDBC/MySQL.
- The frontend keeps only the current logged-in session in browser LocalStorage.
- Admin APIs can be extended with stronger server-side authorization for production use.
