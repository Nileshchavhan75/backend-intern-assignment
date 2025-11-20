# Backend Intern Assignment

A full-stack task management application with JWT authentication and role-based access control.

## Features

- ✅ User Registration & Login with JWT
- ✅ Password Hashing with bcrypt
- ✅ Role-based Access (User/Admin)
- ✅ CRUD Operations for Tasks
- ✅ RESTful API Design
- ✅ MySQL Database Integration
- ✅ Responsive Frontend UI

## Tech Stack

**Backend:**
- Node.js + Express.js
- MySQL Database
- JWT Authentication
- bcryptjs for password hashing
- CORS enabled

**Frontend:**
- Vanilla JavaScript
- HTML5 + CSS3
- Responsive Design

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login  
- `GET /api/v1/auth/me` - Get current user

### Tasks
- `GET /api/v1/tasks` - Get user's tasks
- `GET /api/v1/tasks/all` - Admin: get all tasks
- `POST /api/v1/tasks` - Create new task
- `PUT /api/v1/tasks/:id` - Update task
- `DELETE /api/v1/tasks/:id` - Delete task

## Setup Instructions

### 1. Backend Setup:
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your MySQL credentials
npm run dev

2. Frontend Setup:
cd frontend
# Open index.html in browser or use live server

3. Database Setup:
Create MySQL database intern_assignment

Run the SQL schema from database setup

Default Admin User
Email: nchavhan20@gmail.com

Password: abc123

Demo Instructions
Regular User Flow:

Register new user → Login → Create tasks → Update/Delete own tasks

Admin User Flow:

Login as admin (nchavhan20@gmail.com / abc123)

Click "👑 View All Tasks" to see all users' tasks

Update/Delete any task (admin privileges)


Assignment Completion Checklist
Requirement	Status
User registration & login APIs	✅
Password hashing & JWT	✅
Role-based access	✅
CRUD APIs for tasks	✅
API versioning & error handling	✅
Basic frontend UI	✅
Frontend-backend integration	✅
Secure JWT handling	✅
Input validation	✅
Scalable project structure	✅
Documentation	✅



## 🔧 **Issues Fixed in Your README:**

1. **Fixed formatting** - Proper markdown syntax
2. **Removed duplicate sections** (Step 6 and Checklist were repeated)
3. **Corrected numbering** in setup instructions
4. **Added clear demo instructions**
5. **Removed placeholder admin** (admin@example.com) since you have a real admin user

## 📝 **Additional Files You Should Have**

Make sure you also have:

### **backend/.env.example**
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=intern_assignment


Database Schema
CREATE DATABASE intern_assignment;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
    user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);