# TalentBridge – Job Portal System

A Full-Stack Job Portal Web Application built using React, Python (FastAPI), and PostgreSQL.

## 📌 Project Overview

TalentBridge is a web-based job portal application designed to connect job seekers with recruiters. It provides a platform where candidates can search for job opportunities, upload their resumes, and apply for available positions. Recruiters can create job postings and manage applications received from candidates.

The main objective of this project is to simplify the recruitment process by providing an easy-to-use platform for both job seekers and employers.

## 🚀 Features

### 👨‍💼 Candidate Features
- User registration and login.
- Candidate profile management.
- Browse available job opportunities.
- View detailed job descriptions.
- Upload and manage resumes.
- Apply for job opportunities.
- View submitted applications.

### 🏢 Recruiter Features
- Recruiter registration and login.
- Recruiter profile management.
- Create and publish job vacancies.
- Manage posted jobs.
- View candidate applications.
- Review applicant information.

### 🔐 Authentication
- User authentication.
- Role-based access for candidates and recruiters.
- Protected application pages.

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Python
- FastAPI
- SQLAlchemy
- REST API

### Database
- PostgreSQL

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Postman
- Swagger UI

## 🏗️ System Architecture

The application follows a frontend-backend architecture.

1. React provides the user interface.
2. FastAPI handles backend operations and API requests.
3. PostgreSQL stores application data.
4. SQLAlchemy manages database interactions.
5. REST APIs connect the frontend and backend.

## 📂 Project Structure

```text
JOB PORTAL SYSTEM/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Auth.jsx
│   │   │   ├── Candidate.jsx
│   │   │   ├── CreateJob.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── JobDetails.jsx
│   │   │   ├── Jobs.jsx
│   │   │   └── Recruiter.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── backend/
│   ├── app/
│   │   └── main.py
│   ├── requirements.txt
│   └── .env
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Install the following software:

- Python 3.x
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd "JOB PORTAL SYSTEM"
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\activate
```

Install the required dependencies:

```bash
python -m pip install -r requirements.txt   
```

### 3. Database Configuration

Install and start PostgreSQL.

Configure the database connection in your backend environment configuration.

Example:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/postgres
```

Replace `YOUR_PASSWORD` with your PostgreSQL password.

### 4. Run the Backend

From the backend directory, execute:

```bash
python -m uvicorn app.main:app --reload
```

Backend server:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the frontend URL displayed in the terminal.

## 🔄 Application Workflow

1. Users access the TalentBridge web application.
2. Candidates and recruiters register and log in.
3. Candidates create profiles and upload resumes.
4. Candidates browse available job vacancies.
5. Candidates apply for suitable positions.
6. Recruiters create and publish job opportunities.
7. Recruiters review applications submitted by candidates.

## 🎯 Project Objectives

- Develop a centralized job recruitment platform.
- Simplify the job application process.
- Connect recruiters with potential candidates.
- Provide efficient job posting and application management.
- Implement frontend and backend integration.
- Store and manage application data using PostgreSQL.

## 🔮 Future Enhancements

- Email notifications for application updates.
- Advanced job search and filtering.
- Recruiter dashboard improvements.
- Application status tracking.
- AI-based job recommendations.
- Resume analysis and matching.

## 👨‍💻 Developer

**Project Name:** TalentBridge – Job Portal System

**Project Type:** Full-Stack Web Application

**Frontend:** React.js

**Backend:** Python (FastAPI)

**Database:** PostgreSQL

**Source Code:** GitHub

---

⭐ If you find this project useful, feel free to explore the source code and provide feedback.

**TalentBridge – Connecting Talent with Opportunities.**
