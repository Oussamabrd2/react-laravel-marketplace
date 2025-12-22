import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileAPI } from '../services/api';

const SellerCIN = ({ user, onUserUpdate }) => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user) return;
    // If user is already verified, redirect to seller dashboard
    if (user.role !== 'seller') {
      navigate('/');
    }
    if (user.is_verified) {
      navigate('/seller');
    }
  }, [user]);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) return setError('Veuillez sélectionner une image de CIN');
    setUploading(true);
    setError('');
    try {
      const res = await profileAPI.uploadCIN(file);
      const updatedUser = res.data.user;
      if (onUserUpdate) onUserUpdate(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setSuccess('CIN téléchargé avec succès. En attente de vérification.');
      setTimeout(() => setSuccess(''), 4000);
      // After upload, keep seller on page until admin verifies; navigating to seller dashboard is blocked by verification
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Échec du téléchargement du CIN");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h4>Veuillez télécharger votre CIN pour activer votre compte vendeur</h4>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-danger">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <div className="mb-3 text-center">
                {preview ? (
                  <img src={preview} alt="cin-preview" style={{ maxWidth: '100%', maxHeight: 300 }} />
                ) : (
                  <div className="border p-4 text-muted">Aucune image sélectionnée</div>
                )}
              </div>

              <div className="mb-3">
                <input type="file" accept="image/*" onChange={handleFileChange} />
              </div>

              <div className="d-flex justify-content-between">
                <button className="btn btn-secondary" onClick={() => navigate(-1)}>Retour</button>
                <button className="btn btn-primary" onClick={handleUpload} disabled={uploading}>
                  {uploading ? 'Envoi...' : 'Télécharger le CIN'}
                </button>
              </div>

              <p className="text-muted mt-3">Après le téléchargement, votre compte vendeur restera en attente de vérification par un administrateur.</p>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerCIN;
