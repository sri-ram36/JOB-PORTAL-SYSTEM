
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  BriefcaseBusiness,
  Users,
  FileText,
  MapPin,
  Globe,
  Pencil,
  X,
  Save,
  Download,
  RefreshCw,
  ClipboardList
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Recruiter.css';

export default function Recruiter() {
  const { user } = useAuth();

  const [profile, setProfile] = useState({
    company_name: '',
    company_website: '',
    company_description: '',
    company_location: ''
  });

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');

    const results = await Promise.allSettled([
      api.get('/recruiters/me'),
      api.get('/jobs/recruiter/mine'),
      api.get('/applications/recruiter')
    ]);

    if (results[0].status === 'fulfilled') {
      setProfile({
        company_name: '',
        company_website: '',
        company_description: '',
        company_location: '',
        ...results[0].value.data
      });
    } else {
      setError('Could not load company profile.');
    }

    if (results[1].status === 'fulfilled') {
      setJobs(
        Array.isArray(results[1].value.data)
          ? results[1].value.data
          : []
      );
    }

    if (results[2].status === 'fulfilled') {
      setApplications(
        Array.isArray(results[2].value.data)
          ? results[2].value.data
          : []
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      await api.put('/recruiters/me', profile);
      setMessage('Company profile saved successfully.');
      setEditing(false);
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to save company profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const updateApplicationStatus = async (id, status) => {
    setMessage('');
    setError('');

    try {
      await api.patch(`/applications/${id}/status`, { status });

      setApplications((current) =>
        current.map((application) =>
          application.id === id
            ? { ...application, status }
            : application
        )
      );

      setMessage('Application status updated.');
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Status update failed.'
      );
    }
  };

  const downloadResume = async (id, filename) => {
    if (!id) {
      setError('Resume ID is not available.');
      return;
    }

    try {
      const response = await api.get(
        `/resumes/${id}/download`,
        { responseType: 'blob' }
      );

      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');

      link.href = url;
      link.download = filename || 'resume';

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Resume download failed.'
      );
    }
  };

  const openJobs = jobs.filter(
    (job) => job.status?.toLowerCase() === 'open'
  ).length;

  const shortlisted = applications.filter(
    (application) =>
      application.status?.toLowerCase() === 'shortlisted'
  ).length;

  return (
    <main className="page wrap candidate-dashboard recruiter-dashboard">

      <div className="eyebrow dark">
        RECRUITER WORKSPACE
      </div>

      <div className="candidate-heading">
        <div>
          <h1>
            Welcome, {user?.full_name?.split(' ')[0] || 'Recruiter'}.
          </h1>

          <p className="muted">
            Manage your company profile, job openings and applicants.
          </p>
        </div>

        <div className="recruiter-heading-actions">

          <button
            type="button"
            className="candidate-refresh"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            className="btn"
            to="/recruiter/jobs/new"
          >
            + Post a job
          </Link>

        </div>
      </div>

      {/* Dashboard statistics */}

      <section className="candidate-stats recruiter-stats">

        <div className="candidate-stat">
          <div className="recruiter-stat-icon">
            <BriefcaseBusiness size={21} />
          </div>
          <div>
            <strong>{jobs.length}</strong>
            <span>Total job posts</span>
          </div>
        </div>

        <div className="candidate-stat">
          <div className="recruiter-stat-icon">
            <ClipboardList size={21} />
          </div>
          <div>
            <strong>{openJobs}</strong>
            <span>Open positions</span>
          </div>
        </div>

        <div className="candidate-stat">
          <div className="recruiter-stat-icon">
            <Users size={21} />
          </div>
          <div>
            <strong>{applications.length}</strong>
            <span>Total applicants</span>
          </div>
        </div>

        <div className="candidate-stat">
          <div className="recruiter-stat-icon">
            <FileText size={21} />
          </div>
          <div>
            <strong>{shortlisted}</strong>
            <span>Shortlisted</span>
          </div>
        </div>

      </section>

      {message && (
        <div className="candidate-message success">
          {message}
        </div>
      )}

      {error && (
        <div className="candidate-message error">
          {error}
        </div>
      )}

      {loading ? (
        <section className="candidate-card recruiter-loading">
          <RefreshCw size={20} />
          <p>Loading recruiter dashboard...</p>
        </section>
      ) : (

        <div className="candidate-layout recruiter-layout">

          {/* Company profile */}

          <section className="candidate-card recruiter-company-card">

            <div className="recruiter-card-heading">
              <div>
                <div className="recruiter-section-icon">
                  <Building2 size={20} />
                </div>

                <h2>Company profile</h2>

                <p className="muted">
                  Keep your company information up to date.
                </p>
              </div>

              {!editing && (
                <button
                  type="button"
                  className="candidate-edit-button"
                  onClick={() => {
                    setMessage('');
                    setEditing(true);
                  }}
                >
                  <Pencil size={16} />
                  Edit
                </button>
              )}
            </div>

            {editing ? (

              <form
                className="candidate-form"
                onSubmit={saveProfile}
              >

                <label>
                  Company name
                  <input
                    value={profile.company_name || ''}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        company_name: e.target.value
                      })
                    }
                    required
                  />
                </label>

                <label>
                  Company website
                  <input
                    type="text"
                    placeholder="www.pattonlabs.com"
                    value={profile.company_website || ''}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        company_website: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  Company location
                  <input
                    value={profile.company_location || ''}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        company_location: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  About the company
                  <textarea
                    rows="5"
                    value={profile.company_description || ''}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        company_description: e.target.value
                      })
                    }
                  />
                </label>

                <div className="recruiter-form-actions">

                  <button
                    type="submit"
                    className="btn"
                    disabled={saving}
                  >
                    <Save size={16} />
                    {saving ? 'Saving...' : 'Save changes'}
                  </button>

                  <button
                    type="button"
                    className="candidate-cancel-button"
                    onClick={() => {
                      setEditing(false);
                      loadDashboard();
                    }}
                  >
                    <X size={16} />
                    Cancel
                  </button>

                </div>
              </form>

            ) : (

              <div className="recruiter-company-details">

                <h3>
                  {profile.company_name || 'Company name not added'}
                </h3>

                <p>
                  <MapPin size={16} />
                  {profile.company_location || 'Location not added'}
                </p>

                <p>
                  <Globe size={16} />
                  {profile.company_website || 'Website not added'}
                </p>

                <div className="recruiter-description">
                  {profile.company_description ||
                    'Add a short description about your company.'}
                </div>

              </div>
            )}

          </section>

          {/* Job posts */}

          <section className="candidate-card recruiter-jobs-card">

            <div className="recruiter-card-heading">
              <div>
                <div className="recruiter-section-icon">
                  <BriefcaseBusiness size={20} />
                </div>

                <h2>Your job posts</h2>

                <p className="muted">
                  Review the jobs you have published.
                </p>
              </div>

              <Link
                className="candidate-edit-button"
                to="/recruiter/jobs/new"
              >
                + Add job
              </Link>
            </div>

            {jobs.length ? (

              <div className="recruiter-job-list">

                {jobs.map((job, index) => (
                  <article
                    className="recruiter-job-item"
                    key={job.id || index}
                  >

                    <div className="recruiter-job-main">

                      <div className="recruiter-job-icon">
                        <BriefcaseBusiness size={19} />
                      </div>

                      <div>
                        <h3>{job.title}</h3>

                        <p>
                          <MapPin size={14} />
                          {job.location || 'Location not specified'}
                        </p>

                        <small>
                          {job.employment_type ||
                            'Employment type not specified'}
                        </small>
                      </div>

                    </div>

                    <span
                      className={`recruiter-status ${
                        job.status?.toLowerCase() === 'open'
                          ? 'is-open'
                          : ''
                      }`}
                    >
                      {job.status || 'Unknown'}
                    </span>

                  </article>
                ))}

              </div>

            ) : (

              <div className="candidate-empty">

                <BriefcaseBusiness size={28} />

                <h3>No job posts yet</h3>

                <p>
                  Create your first job opening to start receiving applications.
                </p>

                <Link
                  className="recruiter-empty-cta"
                  to="/recruiter/jobs/new"
                >
                  Post a job
                </Link>

              </div>

            )}

          </section>

          {/* Applicants */}

          <section className="candidate-card recruiter-applicants-card">

            <div className="recruiter-card-heading">
              <div>
                <div className="recruiter-section-icon">
                  <Users size={20} />
                </div>

                <h2>Applicants</h2>

                <p className="muted">
                  Review candidates and update their application status.
                </p>
              </div>

              <span className="recruiter-count">
                {applications.length} applications
              </span>
            </div>

            {applications.length ? (

              <div className="recruiter-applicant-list">

                {applications.map((application, index) => (
                  <article
                    className="recruiter-applicant-item"
                    key={application.id || index}
                  >

                    <div className="recruiter-applicant-top">

                      <div className="recruiter-applicant-avatar">
                        {(application.candidate_name || 'C')
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="recruiter-applicant-info">

                        <h3>
                          {application.candidate_name || 'Candidate'}
                        </h3>

                        <p>
                          {application.candidate_email ||
                            'Email not available'}
                        </p>

                        <small>
                          Applied for: {application.job_title || 'Job'}
                        </small>

                      </div>

                    </div>

                    <div className="recruiter-applicant-controls">

                      <label>
                        Application status

                        <select
                          value={application.status || 'Submitted'}
                          onChange={(e) =>
                            updateApplicationStatus(
                              application.id,
                              e.target.value
                            )
                          }
                        >
                          {[
                            'Submitted',
                            'Under Review',
                            'Shortlisted',
                            'Rejected',
                            'Hired'
                          ].map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </label>

                      {application.resume_filename && (
                        <button
                          type="button"
                          className="recruiter-download-button"
                          onClick={() =>
                            downloadResume(
                              application.resume_id,
                              application.resume_filename
                            )
                          }
                        >
                          <Download size={16} />
                          Download resume
                        </button>
                      )}

                    </div>

                  </article>
                ))}

              </div>

            ) : (

              <div className="candidate-empty">

                <Users size={28} />

                <h3>No applicants yet</h3>

                <p>
                  Applications for your job posts will appear here.
                </p>

              </div>

            )}

          </section>

        </div>
      )}

    </main>
  );
}
