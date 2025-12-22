import { useState, useEffect } from 'react';
import { profileAPI, productsAPI } from '../services/api';

const Profile = ({ user: initialUser, onUserUpdate }) => {
  const [user, setUser] = useState(initialUser);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [userProducts, setUserProducts] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await profileAPI.getProfile();
      const userData = response.data.user;
      setUser(userData);
      setPreviewUrl(userData.profile_image ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${userData.profile_image}` : '');
      setFormData({
        name: userData.name,
        email: userData.email,
        password: '',
        password_confirmation: '',
      });

      // If seller, fetch their products
      if (userData.role === 'seller') {
        try {
          const productsResponse = await productsAPI.getMyProducts();
          setUserProducts(productsResponse.data);
        } catch (err) {
          console.error('Error fetching products:', err);
        }
      }
    } catch (err) {
      setError("Échec du chargement du profil");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleUploadImage = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setError('');
    try {
      const res = await profileAPI.uploadImage(selectedFile);
      const updatedUser = res.data.user;
      setUser(updatedUser);
      setPreviewUrl(res.data.url || (updatedUser.profile_image ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${updatedUser.profile_image}` : ''));
      // update parent and localStorage
      if (onUserUpdate) onUserUpdate(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setSelectedFile(null);
      setSuccess("Image de profil mise à jour avec succès !");
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Échec de l'envoi de l'image");
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear messages when user starts typing
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    // Validate password confirmation if password is provided
    if (formData.password && formData.password !== formData.password_confirmation) {
      setError('Les mots de passe ne correspondent pas');
      setSaving(false);
      return;
    }

    try {
      const updateData = {
        name: formData.name,
        email: formData.email,
      };

      // Only include password if provided
      if (formData.password) {
        updateData.password = formData.password;
        updateData.password_confirmation = formData.password_confirmation;
      }

      const response = await profileAPI.updateProfile(updateData);
      const updatedUser = response.data.user;
      
      setUser(updatedUser);
      setFormData({
        ...formData,
        password: '',
        password_confirmation: '',
      });
      
      // Update user in parent component and localStorage
      if (onUserUpdate) {
        onUserUpdate(updatedUser);
      }
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setSuccess('Profil mis à jour avec succès !');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
        (err.response?.data?.errors ? Object.values(err.response.data.errors).flat().join(', ') : "Échec de la mise à jour du profil");
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="d-flex justify-content-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <div className="row">
        {/* Profile Form Section */}
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h3>Mon profil</h3>
            </div>
            <div className="card-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}
              {success && (
                <div className="alert alert-success" role="alert">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="d-flex justify-content-center mb-4">
                  <div className="text-center">
                    <div className="mb-3">
                      <img
                        src={previewUrl || '/default-avatar.svg'}
                        alt="profile"
                        className="rounded-circle shadow"
                        style={{ width: 120, height: 120, objectFit: 'cover' }}
                      />
                    </div>
                    <div className="mb-2">
                      <input type="file" accept="image/*" onChange={handleFileChange} />
                    </div>
                    <div>
                      <button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={() => { setSelectedFile(null); setPreviewUrl(user.profile_image ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${user.profile_image}` : ''); }}>
                        Annuler
                      </button>
                      <button type="button" className="btn btn-primary btn-sm" onClick={handleUploadImage} disabled={uploading || !selectedFile}>
                        {uploading ? 'Envoi...' : "Enregistrer l'image"}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">
                    Nom
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="email" className="form-label">
                    Email
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="role" className="form-label">
                    Rôle
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="role"
                    value={user.role}
                    disabled
                    style={{ textTransform: 'capitalize' }}
                  />
                  <small className="text-muted">Le rôle ne peut pas être modifié</small>
                </div>

                <hr className="my-4" />
                <h5>Modifier le mot de passe (optionnel)</h5>
                <p className="text-muted">Laissez vide si vous ne souhaitez pas changer le mot de passe</p>

                <div className="mb-3">
                  <label htmlFor="password" className="form-label">
                    Nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength="8"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="password_confirmation" className="form-label">
                    Confirmer le nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="password_confirmation"
                    name="password_confirmation"
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    minLength="8"
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Enregistrement...' : 'Mettre à jour le profil'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* User Info Sidebar */}
        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5>Account Information</h5>
            </div>
            <div className="card-body">
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Role:</strong> <span style={{ textTransform: 'capitalize' }}>{user.role}</span></p>
              <p><strong>Member Since:</strong> {new Date(user.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Seller's Products Section */}
          {user.role === 'seller' && (
            <div className="card mt-3">
              <div className="card-header">
                <h5>My Products</h5>
              </div>
              <div className="card-body">
                {userProducts.length === 0 ? (
                  <p className="text-muted">You haven't added any products yet.</p>
                ) : (
                  <>
                    <p><strong>Total Products:</strong> {userProducts.length}</p>
                    <a href="/seller" className="btn btn-sm btn-primary">
                      Manage Products
                    </a>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
