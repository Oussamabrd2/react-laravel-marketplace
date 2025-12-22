import { useState, useEffect } from 'react';
import { productsAPI } from '../services/api';

const SellerDashboard = ({ user }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    image: null,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user?.role === 'seller') {
      fetchProducts();
    }
  }, [user]);

  // If seller is not verified, show notice and block creation/edit actions
  const sellerNotVerified = user?.role === 'seller' && !user?.is_verified;

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getMyProducts();
      setProducts(response.data);
    } catch (err) {
      setError("Échec du chargement des produits");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    if (e.target.name === 'image') {
      setFormData({
        ...formData,
        image: e.target.files[0],
      });
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingProduct) {
        await productsAPI.update(editingProduct.id, formData);
        setSuccess('Produit mis à jour avec succès !');
      } else {
        await productsAPI.create(formData);
        setSuccess('Produit créé avec succès !');
      }
      setShowModal(false);
      setFormData({ title: '', description: '', category: '', price: '', image: null });
      setEditingProduct(null);
      fetchProducts();
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
        (err.response?.data?.errors ? Object.values(err.response.data.errors).flat().join(', ') : "Échec de l'enregistrement du produit");
      setError(errorMessage);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      description: product.description || '',
      category: product.category || '',
      price: product.price,
      image: null,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce produit ? Cette action est irréversible.")) {
      try {
        await productsAPI.delete(id);
        setSuccess('Produit supprimé avec succès !');
        fetchProducts();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(err.response?.data?.message || "Échec de la suppression du produit");
        console.error(err);
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({ title: '', description: '', category: '', price: '', image: null });
    setEditingProduct(null);
    setError('');
    setSuccess('');
  };

  if (user?.role !== 'seller') {
    return (
      <div className="container mt-5">
        <div className="alert alert-warning">Vous devez être vendeur pour accéder à cette page.</div>
      </div>
    );
  }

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
      <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
          <h2>Tableau de bord vendeur — Mes produits</h2>
          <p className="text-muted">Gérez vos annonces</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)} disabled={sellerNotVerified}>
          <i className="bi bi-plus-circle"></i> Ajouter un produit
        </button>
      </div>

      {sellerNotVerified && (
        <div className="alert alert-warning">Veuillez télécharger votre CIN pour activer votre compte vendeur. Vous ne pouvez pas ajouter de produits tant que votre compte n'est pas vérifié.</div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {success}
          <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
        </div>
      )}

      {products.length > 0 && (
        <div className="alert alert-info">
          <strong>Total de produits :</strong> {products.length} {products.length === 1 ? 'produit' : 'produits'}
        </div>
      )}

      <div className="row">
        {products.length === 0 ? (
          <div className="col-12">
            <div className="alert alert-info text-center">
              <h5>Pas encore de produits</h5>
              <p>Vous n'avez pas encore ajouté de produits. Cliquez sur "Ajouter un produit" pour commencer !</p>
            </div>
          </div>
        ) : (
          products.map((product) => (
            <div key={product.id} className="col-md-4 mb-4">
              <div className="card h-100 shadow-sm">
                {product.image ? (
                  <img
                    src={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${product.image}`}
                    className="card-img-top"
                    alt={product.title}
                    style={{ height: '200px', objectFit: 'cover' }}
                  />
                ) : (
                  <div 
                    className="card-img-top bg-light d-flex align-items-center justify-content-center"
                    style={{ height: '200px' }}
                  >
                    <span className="text-muted">Pas d'image</span>
                  </div>
                )}
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{product.title}</h5>
                  <p className="card-text">
                    <strong className="text-primary fs-4">${parseFloat(product.price).toFixed(2)}</strong>
                  </p>
                  <p className="card-text">
                    <small className="text-muted">
                      Created: {new Date(product.created_at).toLocaleDateString()}
                    </small>
                  </p>
                  <div className="mt-auto">
                    <button
                      className="btn btn-warning me-2"
                      onClick={() => handleEdit(product)}
                      disabled={sellerNotVerified}
                    >
                      <i className="bi bi-pencil"></i> Modifier
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(product.id)}
                      disabled={sellerNotVerified}
                    >
                      <i className="bi bi-trash"></i> Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleCloseModal}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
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
                  <div className="mb-3">
                    <label htmlFor="title" className="form-label">
                      Titre
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="description" className="form-label">
                      Description
                    </label>
                    <textarea
                      className="form-control"
                      id="description"
                      name="description"
                      rows="3"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="category" className="form-label">
                      Catégorie
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      placeholder="ex. Électronique, Vêtements..."
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="price" className="form-label">
                      Prix
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="image" className="form-label">
                      Image
                    </label>
                    <input
                      type="file"
                      className="form-control"
                      id="image"
                      name="image"
                      accept="image/*"
                      onChange={handleInputChange}
                    />
                    {editingProduct && editingProduct.image && !formData.image && (
                      <small className="text-muted">
                        L'image actuelle sera conservée si aucune nouvelle image n'est sélectionnée.
                      </small>
                    )}
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCloseModal}
                  >
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingProduct ? 'Mettre à jour' : 'Créer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerDashboard;
