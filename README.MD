
# Cleanit

A case study project demonstrating full-stack development with Docker containerization. Developed in 5 hours.

## Overview

Cleanit is a complete application featuring:
- **Backend** - Server-side API
- **Frontend** - Client-side interface
- **Database** - MongoDB containerized

## Getting Started

### Prerequisites
- Docker
- Docker Compose

### Installation & Running

Build the project:
```bash
docker compose build
```

Start all services:
```bash
docker compose up
```

The application will be available once all containers are running.

## Architecture

- **Backend**: REST API service / DB Connection
- **Frontend**: Next.js Web App / Rerouting /api calls to backend
- **Database**: MongoDB in Docker container


## Screenshots

| | |
|---|---|
| ![Login](screenshots/cleanit-login.png) | ![Home](screenshots/cleanit-home.png) |
| ![Users](screenshots/cleanit-users.png) | ![Create User](screenshots/cleanit-createuser.png) |
| ![Orders](screenshots/cleanit-orders.png) | ![Create Order](screenshots/cleanit-createorder.png) |
| ![Order Detail](screenshots/cleanit-orderdetail.png) | |


## License

MIT
