# Task Flow – Task Management System

**Task Flow** is a full-stack task management application designed to simplify project management, task assignment, and team collaboration through role-based access control.

## 🚀 Features

### 👨‍💼 Admin
- Manage departments, users, and projects.
- Create, update, and delete tasks.
- Monitor overall project and team progress.
- View reports and task statistics.

### 👨‍💻 Manager
- View department-specific team information.
- Create tasks within existing projects.
- Assign tasks to employees in their department.
- Track team task progress.
- Manage eligible tasks within assigned permissions.

### 👤 Employee
- View assigned tasks.
- Update task status.
- Track personal task progress.
- View task-related information.

### 🔐 Additional Features
- Role-based authentication and authorization.
- Forgot password and password reset functionality.
- Email notifications.
- Department-based access control.
- Responsive user interface.
- Toast notifications for user feedback.

## 🛠️ Technologies Used

### Backend
- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- MySQL
- Maven

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- React Router

### Tools
- Spring Tool Suite (STS)
- Visual Studio Code
- MySQL Workbench
- Postman
- Git & GitHub

## 📂 Project Structure

```text
Task_Management/
│
├── Task_Management/              # Spring Boot Backend
│   ├── src/
│   └── pom.xml
│
├── task_management_frontend/     # React Frontend
│   ├── src/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Sivakumar1s/task-flow.git
```

### 2. Backend Setup

- Open the `Task_Management` folder in Spring Tool Suite.
- Configure your MySQL database.
- Create the required database.
- Add your local application configuration.
- Run the Spring Boot application.

### 3. Frontend Setup

Navigate to the frontend folder:

```bash
cd task_management_frontend
```

Install dependencies:

```bash
npm install
```

Start the React application:

```bash
npm run dev
```

## 🔒 Configuration

Configure your database credentials, email settings, application secrets, and frontend URL in your local backend configuration.

**Do not commit passwords, API keys, tokens, or other sensitive credentials to GitHub.**

## 🎯 Project Objective

The main objective of Task Flow is to demonstrate full-stack development skills, REST API integration, authentication, authorization, database relationships, and role-based workflow management.

## 👨‍💻 Developer

**Sivakumar**

GitHub: [Sivakumar1s](https://github.com/Sivakumar1s)

---

⭐ If you find this project interesting, feel free to explore the repository!
