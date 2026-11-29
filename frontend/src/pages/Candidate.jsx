import "./Candidate.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound, BriefcaseBusiness, FileText, MapPin,
  Phone, Pencil, X, Save, Upload, RefreshCw
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyProfile = {
  phone: "",
  location: "",
  headline: "",
  skills: "",
  experience_years: 0,
};

function normalizeProfile(data = {}) {
  return {
    phone: data.phone || "",
    location: data.location || "",
    headline: data.headline || "",
    skills: Array.isArray(data.skills)
      ? data.skills.join(", ")
      : data.skills || "",
    experience_years: data.experience_years ?? 0,
  };
}

export default function Candidate() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(emptyProfile);
  const [originalProfile, setOriginalProfile] = useState(emptyProfile);
  const [applications, setApplications] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [file, setFile] = useState(null);

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        api.get("/candidates/me"),
        api.get("/applications/candidate/me"),
        api.get("/candidates/me/resumes"),
      ]);

      const profileResult = results[0];
      const applicationResult = results[1];
      const resumeResult = results[2];

      if (profileResult.status === "fulfilled") {
        const data = normalizeProfile(profileResult.value.data);
        setProfile(data);
        setOriginalProfile(data);
      } else {
        setError("Unable to load your profile. Please try again.");
      }

      if (applicationResult.status === "fulfilled") {
        setApplications(applicationResult.value.data || []);
      }

      if (resumeResult.status === "fulfilled") {
        setResumes(resumeResult.value.data || []);
      }
    } catch {
      setError("Unable to load dashboard information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setEditing(false);
    setMessage("");
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...profile,
        phone: profile.phone.trim(),
        location: profile.location.trim(),
        headline: profile.headline.trim(),
        skills: profile.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        experience_years: Number(profile.experience_years),
      };

      await api.put("/candidates/me", payload);

      // Fetch the saved profile again from the backend.
      const response = await api.get("/candidates/me");
      const updated = normalizeProfile(response.data);

      setProfile(updated);
      setOriginalProfile(updated);
      setEditing(false);
      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        typeof err.response?.data?.detail === "string"
          ? err.response.data.detail
          : "Unable to save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) return;

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      await api.post("/candidates/me/resumes", formData);

      const response = await api.get("/candidates/me/resumes");
      setResumes(response.data || []);

      setFile(null);
      e.target.reset();

      setMessage("Resume uploaded successfully.");
    } catch (err) {
      setError(
        typeof err.response?.data?.detail === "string"
          ? err.response.data.detail
          : "Resume upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <main className="page wrap">
        <p>Loading your candidate dashboard...</p>
      </main>
    );
  }

  return (
    <main className="page wrap candidate-dashboard">

      <div className="candidate-heading">
        <div>
          <div className="eyebrow dark">CANDIDATE WORKSPACE</div>

          <h1>
            Welcome back, {user?.full_name?.split(" ")[0] || "Candidate"}.
          </h1>

          <p className="muted">
            Manage your professional profile and track your career progress.
          </p>
        </div>

        <button
          type="button"
          className="candidate-refresh"
          onClick={loadDashboard}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {message && (
        <div className="candidate-message success" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="candidate-message error" role="alert">
          {error}
        </div>
      )}

      <div className="candidate-stats">
        <div className="candidate-stat">
          <BriefcaseBusiness size={22} />
          <div>
            <strong>{applications.length}</strong>
            <span>Applications</span>
          </div>
        </div>

        <div className="candidate-stat">
          <FileText size={22} />
          <div>
            <strong>{resumes.length}</strong>
            <span>Resumes</span>
          </div>
        </div>

        <div className="candidate-stat">
          <UserRound size={22} />
          <div>
            <strong>{profile.headline ? "Ready" : "Incomplete"}</strong>
            <span>Profile status</span>
          </div>
        </div>
      </div>

      <div className="candidate-layout">

        {/* PROFILE SECTION */}
        <section className="candidate-card">
          <div className="candidate-card-header">
            <div>
              <h2>Professional Profile</h2>
              <p>Keep your professional information up to date.</p>
            </div>

            {!editing && (
              <button
                type="button"
                className="candidate-edit-button"
                onClick={() => {
                  setEditing(true);
                  setMessage("");
                  setError("");
                }}
              >
                <Pencil size={16} /> Edit Profile
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="candidate-form">

              <label>
                Professional headline
                <input
                  name="headline"
                  value={profile.headline}
                  onChange={handleChange}
                  placeholder="e.g. Software Engineer | React | Python"
                  maxLength={250}
                />
              </label>

              <label>
                Phone number
                <input
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                />
              </label>

              <label>
                Location
                <input
                  name="location"
                  value={profile.location}
                  onChange={handleChange}
                  placeholder="City, Country"
                />
              </label>

              <label>
                Skills
                <textarea
                  name="skills"
                  value={profile.skills}
                  onChange={handleChange}
                  placeholder="React, JavaScript, Python, SQL"
                  rows={3}
                />
                <small>Separate each skill with a comma.</small>
              </label>

              <label>
                Years of experience
                <input
                  type="number"
                  name="experience_years"
                  min="0"
                  max="60"
                  value={profile.experience_years}
                  onChange={handleChange}
                />
              </label>

              <div className="candidate-form-actions">
                <button
                  type="button"
                  className="candidate-cancel-button"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  <X size={16} /> Cancel
                </button>

                <button
                  type="submit"
                  className="btn"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>

            </form>
          ) : (
            <div className="candidate-profile-view">

              <h3>{user?.full_name || "Your Name"}</h3>

              <p className="candidate-headline">
                {profile.headline || "Add your professional headline"}
              </p>

              <div className="candidate-detail">
                <Phone size={17} />
                {profile.phone || "Phone number not added"}
              </div>

              <div className="candidate-detail">
                <MapPin size={17} />
                {profile.location || "Location not added"}
              </div>

              <div className="candidate-detail">
                <BriefcaseBusiness size={17} />
                {profile.experience_years} years of experience
              </div>

              <div className="candidate-skills">
                <h4>Skills</h4>

                {profile.skills ? (
                  <div className="candidate-skill-list">
                    {profile.skills.split(",").map((skill, index) => (
                      <span key={`${skill}-${index}`}>
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="muted">No skills added yet.</p>
                )}
              </div>

            </div>
          )}
        </section>

        {/* RIGHT COLUMN */}
        <div className="candidate-side">

          {/* RESUME SECTION */}
          <section className="candidate-card">
            <div className="candidate-card-header">
              <div>
                <h2>My Resumes</h2>
                <p>Upload your latest resume.</p>
              </div>
              <FileText size={22} />
            </div>

            <form onSubmit={handleUpload} className="candidate-upload">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />

              <button
                type="submit"
                className="btn"
                disabled={!file || uploading}
              >
                <Upload size={16} />
                {uploading ? "Uploading..." : "Upload Resume"}
              </button>
            </form>

            <div className="candidate-resume-list">
              {resumes.length > 0 ? (
                resumes.map((resume, index) => (
                  <div className="candidate-resume-item" key={resume.id || index}>
                    <FileText size={19} />
                    <span>{resume.filename || "Uploaded resume"}</span>
                  </div>
                ))
              ) : (
                <p className="muted">No resumes uploaded yet.</p>
              )}
            </div>
          </section>

          {/* APPLICATION SECTION */}
          <section className="candidate-card">
            <div className="candidate-card-header">
              <div>
                <h2>My Applications</h2>
                <p>Track your job application activity.</p>
              </div>
              <span className="candidate-count">
                {applications.length}
              </span>
            </div>

            <div className="candidate-application-list">
              {applications.length > 0 ? (
                applications.map((application, index) => (
                  <div
                    className="candidate-application-item"
                    key={application.id || index}
                  >
                    <div>
                      <strong>
                        {application.job_title || "Job application"}
                      </strong>
                      <p>{application.company_name || "Company"}</p>
                    </div>

                    <span className="chip">
                      {application.status || "Pending"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="candidate-empty">
                  <BriefcaseBusiness size={30} />
                  <p>You haven't applied for any jobs yet.</p>
                  <Link to="/jobs">Explore available jobs</Link>
                </div>
              )}
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
