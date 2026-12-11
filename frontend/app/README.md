# BlogSite - Blog Management Application

## Project Description

BlogSite is a full-stack blog management application that allows
users to create, view, edit and delete blog posts.

The application provides a responsive user interface, image
upload functionality, form validation and REST API integration
with a MySQL database.

## Features

- Create new blog posts.
- Display all blogs on the homepage.
- View individual blog details.
- Edit existing blog posts.
- Delete blog posts.
- Upload blog images.
- Replace existing blog images.
- Retain images when updating other blog details.
- Client-side and server-side form validation.
- Responsive user interface.
- REST API integration.
- Database configuration using a private environment file.

## Technology Stack

### Frontend

- Next.js
- React.js
- JavaScript
- HTML5
- CSS3

### Backend

- PHP 8.2
- PHP PDO
- REST APIs

### Database

- MySQL

### Development Tools

- Visual Studio Code
- MySQL Workbench
- Postman
- Git
- GitHub
- Node.js
- npm

## Folder Structure

```text
blogsite/
├── backend/
│   ├── uploads/
│   ├── blogs.php
│   └── db.php
├── database/
│   └── schema.sql
├── frontend/
│   ├── app/
│   │   ├── page.js
│   │   ├── layout.js
│   │   └── globals.css
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   └── next.config.mjs
├── .env.example
├── .gitignore
└── README.md
```

## Installation Instructions

### Prerequisites

Install the following software:

- Node.js 22 or later
- npm
- PHP 8.2 or later
- MySQL Server
- Git

Enable the following PHP extensions:

- PDO MySQL
- Fileinfo
- Mbstring

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd blogsite
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### 3. Database Setup

Open MySQL Workbench and execute the SQL statements
provided in:

```text
database/schema.sql
```

This creates the blogsite database and blogs table.

### 4. Database Configuration

Create a file named `.env` in the project root directory.

Copy the configuration from `.env.example` and provide
your MySQL credentials.

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=blogsite
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
```

The configured MySQL user must have permission to read,
insert, update and delete records in the blogsite database.

Do not upload the actual `.env` file to GitHub.

## Running the Application

### Start MySQL

Ensure the MySQL database server is running.

### Start the Backend

Open a terminal from the project root directory.

```bash
cd backend
php -S localhost:8000
```

Backend URL:

http://localhost:8000

### Start the Frontend

Open another terminal from the project root directory.

```bash
cd frontend
npm run dev
```

Frontend URL:

http://localhost:3000

Keep both servers running while using the application.

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /blogs.php | Retrieve all blogs |
| GET | /blogs.php?id=1 | Retrieve an individual blog |
| POST | /blogs.php | Create a new blog |
| PUT | /blogs.php?id=1 | Update blog details using JSON |
| POST | /blogs.php?id=1 | Update blog with multipart data and _method=PUT |
| DELETE | /blogs.php?id=1 | Delete a blog |

### Blog Fields

- id
- title
- description
- image
- publish_date

### Image Upload

Supported image formats:

- JPG
- JPEG
- PNG
- WEBP

Application maximum image size: 5 MB.

PHP upload_max_filesize and post_max_size must also
be configured to accommodate the upload.

Uploaded images are stored in the backend/uploads directory.

## Database Structure

| Column | Data Type | Constraint |
|--------|-----------|------------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| title | VARCHAR(255) | NOT NULL |
| description | TEXT | NOT NULL |
| image | VARCHAR(255) | NOT NULL |
| publish_date | DATE | NOT NULL |

## Validation

- Required field validation.
- Blog title length validation.
- Publish date validation.
- Image format validation.
- Image size validation.
- Blog ID validation.
- Prepared SQL statements.

## Current Limitations

- Intended for local development.
- Authentication and authorization are not implemented.
- Production deployment is not configured.

## Future Enhancements

- User authentication.
- Blog categories.
- Search and filtering.
- Pagination.
- Comments and likes.
- Admin dashboard.
- Cloud image storage.
- Production deployment.

## AI Assistance Disclosure

ChatGPT was used to assist with code generation,
implementation, debugging and documentation.

This project contains AI-assisted code and is not
represented as independently authored work.

## Developer

Gajula Yeshwanth

B.Tech - Computer Science and Engineering
(Artificial Intelligence and Machine Learning)