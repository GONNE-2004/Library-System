# Online Library Management System

## Stack

- Node.js + Express
- MySQL (`mysql2`)
- Vanilla HTML/CSS/JavaScript frontend
- JWT + bcrypt authentication

## Run With Docker

1. From the project root, start containers:
   - `docker-compose up --build`
2. Open app in browser:
   - `http://localhost:3000`

The backend auto-creates tables on startup using `backend/config/initDb.js`.

## Role-Based Access Rules

- `admin` can add/update/delete books, view all users, and view all borrowing records.
- `user` can view books, borrow, return, and see own borrowed books.
- Book modification is enforced in backend middleware, not only in frontend.

## API Endpoints

- `POST /register`
- `POST /login`
- `GET /books`
- `POST /books` (admin)
- `PUT /books/:id` (admin)
- `DELETE /books/:id` (admin)
- `POST /borrow`
- `POST /return`
- `GET /my-books`
- `GET /users` (admin)
- `GET /borrow-records` (admin)

## Notes

- New registrations are created with role `user` by default.
- Create admin accounts directly in the database when needed.

## Frontend Pages

- `/login.html`
- `/register.html`
- `/dashboard.html`
