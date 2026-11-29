-- PostgreSQL schema matching the SQLAlchemy entities.
CREATE TYPE user_role AS ENUM ('candidate','recruiter');
CREATE TYPE employment_type AS ENUM ('Full-time','Part-time','Contract','Internship','Remote');
CREATE TYPE job_status AS ENUM ('open','closed');
CREATE TYPE application_status AS ENUM ('Submitted','Under Review','Shortlisted','Rejected','Hired');

CREATE TABLE users (
 id BIGSERIAL PRIMARY KEY, full_name VARCHAR(120) NOT NULL,
 email VARCHAR(255) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
 role user_role NOT NULL, is_active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE candidate_profiles (
 id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
 phone VARCHAR(30), location VARCHAR(160), headline VARCHAR(180), skills TEXT DEFAULT '',
 experience_years INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE recruiter_profiles (
 id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
 company_name VARCHAR(180) NOT NULL, company_website VARCHAR(255),
 company_description TEXT, company_location VARCHAR(160)
);
CREATE TABLE jobs (
 id BIGSERIAL PRIMARY KEY, recruiter_id BIGINT NOT NULL REFERENCES recruiter_profiles(id) ON DELETE CASCADE,
 title VARCHAR(180) NOT NULL, description TEXT NOT NULL, location VARCHAR(160) NOT NULL,
 min_salary INTEGER, max_salary INTEGER, employment_type employment_type NOT NULL,
 skills TEXT NOT NULL DEFAULT '', status job_status NOT NULL DEFAULT 'open',
 created_at TIMESTAMPTZ DEFAULT NOW(),
 CONSTRAINT ck_job_salary_range CHECK (min_salary IS NULL OR max_salary IS NULL OR min_salary <= max_salary)
);
CREATE TABLE resumes (
 id BIGSERIAL PRIMARY KEY, candidate_id BIGINT NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
 original_filename VARCHAR(255) NOT NULL, stored_filename VARCHAR(255) NOT NULL UNIQUE,
 content_type VARCHAR(120) NOT NULL
);
CREATE TABLE applications (
 id BIGSERIAL PRIMARY KEY, job_id BIGINT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
 candidate_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 resume_id BIGINT REFERENCES resumes(id) ON DELETE SET NULL,
 cover_letter VARCHAR(3000), status application_status NOT NULL DEFAULT 'Submitted',
 applied_at TIMESTAMPTZ DEFAULT NOW(),
 CONSTRAINT uq_candidate_job_application UNIQUE(job_id,candidate_id)
);
CREATE INDEX ix_jobs_title ON jobs(title);
CREATE INDEX ix_jobs_location ON jobs(location);
CREATE INDEX ix_applications_job ON applications(job_id);
CREATE INDEX ix_applications_candidate ON applications(candidate_id);
