# Home Security App

A full-stack web application for managing video files from a directory. It provides a user-friendly interface to view, download, and manage video recordings with features like file historization, sorting, filtering, and secure access.

It can be used for a video surveillance system that is serving the video files via FTP to a designated folder for video backup.

## Features

- **File Management**: Display file details including size, date/time, camera number, and video thumbnails
- **View**: View the contents of the video files after clicking the play button
- **Download & Delete**: Download files locally or delete them from the system
- **Database Historization**: Store file metadata in SQLite database
- **Dashboard Summary**: View total number of files and storage usage
- **Sorting & Filtering**: Sort by date or size, filter by date or camera number
- **Integration**: Link to the original surveillance system app
- **Security**: Login system with encrypted credentials

## Tech Stack

- **Backend**: Java 17, Spring Boot 3.5
- **Frontend**: Angular 18, Flowbite 3.1.2, Tailwind CSS 4.1.7
- **Database**: SQLite 3.50.3
- **Deployment**: On Linux machine, FE on Nginx, BE on systemd

## Prerequisites

- Java 17 
- Node.js 20 and npm 10
- Maven 4 (for building the backend)
- SQLite (included in the project)

Backend configuration should be in a separate yml file application-dev.yml and should contain the following properties:
```yaml
   spring:
      datasource:
         url: jdbc:sqlite:<path-to-db-file>\\home-security.db

   app:
      address-and-port: http://localhost:4200
      user:
         username: example
         password: example
      environment:
         base-path: the path where the video files are stored
```

## Installation

### Backend (Spring Boot)

1. Navigate to the `home-security-api` directory:
   ```
   cd home-security-api
   ```

2. Build the application:
   ```
   ./mvnw clean package
   ```

3. Run the application:
   ```
   java -jar home-security-api-1.0.0-SNAPSHOT.jar
   ```

The backend will start on `http://localhost:8080` (or configured port).

### Frontend (Angular)

1. Navigate to the `home-security-ui` directory:
   ```
   cd home-security-ui
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Run the development server:
   ```
   ng serve
   ```

The frontend will be available at `http://localhost:4200`.

## Usage

1. Access the application through the frontend URL.
2. Log in with your credentials.
3. Browse and manage video files using the interface.
4. Use filters and sorting to find specific recordings.
5. Download or delete files as needed.

## Deployment

- **Frontend**: Serve via Nginx
- **Backend**: Run as a systemd service
