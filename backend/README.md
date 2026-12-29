# EasyTalk AI — Backend

**AI-Powered Language Learning Platform**

EasyTalk AI is an AI-powered language learning platform developed as a university graduation project. This repository contains the backend application, built with Laravel and PHP, providing RESTful APIs for communication with the frontend and managing application data.

## Tech Stack

- **Backend:** Laravel (PHP)
- **Database:** MySQL
- **API:** REST API
- **Dependency Management:** Composer
- **Version Control:** Git & GitHub

## Current Features

- Laravel backend initialized and configured.
- REST API structure established.
- Lesson retrieval and creation endpoints available.
- MySQL database connection support.
- CORS configuration prepared for frontend integration.
- Environment configuration managed through `.env`.

## API Endpoints

The following endpoints are currently available:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/lessons` | Retrieve all lessons |
| POST | `/api/lessons` | Create a new lesson |

**Local API Base URL:**

```text
http://127.0.0.1:8080/api
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- PHP (compatible with the Laravel version)
- Composer
- MySQL
- Git

### Installation

1. Clone the repository:

```bash
git clone https://github.com/ayachekhab09-gif/easytalk-ai.git
cd easytalk-ai
```

2. Install dependencies:

```bash
composer install
```

3. Create the environment file:

```bash
cp .env.example .env
```

4. Generate the application key:

```bash
php artisan key:generate
```

5. Configure your MySQL database credentials in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=easytalk_ai
DB_USERNAME=root
DB_PASSWORD=
```

6. Run database migrations:

```bash
php artisan migrate
```

7. Start the development server:

```bash
php artisan serve --port=8080
```

The backend will be available at:

**http://127.0.0.1:8080**

## Frontend Integration

The frontend is developed separately using:

- React
- TypeScript
- Vite
- Tailwind CSS 3
- PostCSS
- shadcn/ui

To connect the frontend to the backend, configure the frontend `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8080/api
```

The frontend can then send HTTP requests to the Laravel API.

**CORS Configuration:** The backend uses `config/cors.php` to manage allowed frontend origins. Make sure the frontend development and production URLs are properly configured.

## Project Structure

```text
easytalk-ai/
├── app/
│   ├── Http/
│   │   └── Controllers/
│   └── Models/
├── config/
│   └── cors.php
├── database/
│   └── migrations/
├── routes/
│   └── api.php
├── tests/
├── .env.example
├── .gitignore
├── artisan
├── composer.json
└── README.md
```

## Security

- `.env` files containing sensitive credentials are excluded from version control.
- The `vendor/` directory is excluded and dependencies are installed through Composer.
- Only `.env.example` is committed as an environment configuration template.
- Database credentials and private API keys must never be shared publicly.
- Production environments should use secure configuration settings and disable debug mode.

## Development Status

The backend is currently in its initial development stage. The Laravel foundation, repository setup, and basic lesson API endpoints are available. Additional features, including authentication, AI integration, and advanced learning functionalities, are planned for future development.

## Team & Repository

**Project:** EasyTalk AI  
**Repository:** [GitHub — EasyTalk AI](https://github.com/ayachekhab09-gif/easytalk-ai)  
**Branch:** `main`  
**Project Type:** University Graduation Project

---

*EasyTalk AI — Making Language Learning Smarter and More Interactive.*
