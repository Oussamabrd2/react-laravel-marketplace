import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      onLogout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      onLogout();
      navigate('/login');
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <span className="text-primary">Market</span>Place
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                <i className="bi bi-grid-fill me-1" /> Produits
              </Link>
            </li>
            {user?.role === 'seller' && (
              <li className="nav-item">
                <Link className="nav-link" to="/seller">
                  <i className="bi bi-bag-check-fill me-1" /> Mes produits
                </Link>
              </li>
            )}
            {user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/conversations">
                    <i className="bi bi-chat-dots-fill me-1" /> Conversations
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/profile">
                    <i className="bi bi-person-circle me-1" /> Profil
                  </Link>
                </li>
              </>
            )}
          </ul>
          <ul className="navbar-nav">
            {user ? (
              <>
                <li className="nav-item d-flex align-items-center me-3">
                  <span className="navbar-text small text-light text-opacity-75 d-none d-md-inline">
                    Connecté en tant que <span className="fw-semibold">{user.name}</span>{' '}
                    <span className="badge bg-secondary text-uppercase ms-1">
                      {user.role === 'seller' ? 'Vendeur' : (user.role === 'buyer' ? 'Acheteur' : user.role)}
                    </span>
                  </span>
                </li>

                {/* Avatar + Dropdown */}
                <li className="nav-item dropdown">
                  <a
                    className="nav-link dropdown-toggle d-flex align-items-center"
                    href="#"
                    id="profileDropdown"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <img
                      src={user.profile_image ? `${API_BASE}/storage/${user.profile_image}` : '/default-avatar.svg'}
                      alt="avatar"
                      className="rounded-circle"
                      style={{ width: 40, height: 40, objectFit: 'cover', boxShadow: '0 0 0 2px rgba(255,255,255,0.05)' }}
                    />
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end shadow" aria-labelledby="profileDropdown">
                    <li>
                      <Link className="dropdown-item" to="/profile">
                        Profile
                      </Link>
                    </li>
                    <li>
                      <hr className="dropdown-divider" />
                    </li>
                    <li>
                      <button className="dropdown-item text-danger" onClick={handleLogout}>
                        Logout
                      </button>
                    </li>
                  </ul>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/register">
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
