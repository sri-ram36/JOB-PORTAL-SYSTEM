
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <header className="nav">
      <div className="wrap navin">
        <Link className="logo" to="/">
          <i><BriefcaseBusiness size={18} /></i>
          Talent<span>Bridge</span>
        </Link>

        <nav>
          <NavLink to="/jobs">Find jobs</NavLink>

          {user ? (
            <>
              <NavLink to={user.role === 'recruiter' ? '/recruiter' : '/candidate'}>
                Dashboard
              </NavLink>

              <button
                className="linkbtn"
                onClick={() => {
                  logout();
                  nav('/');
                }}
              >
                <LogOut size={15} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link className="btn small" to="/register">Get started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
