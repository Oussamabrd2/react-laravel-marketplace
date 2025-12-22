import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsAPI, chatAPI } from '../services/api';

const Dashboard = ({ user }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chatMessage, setChatMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAll();
      setProducts(response.data);
    } catch (err) {
      setError("Échec du chargement des produits");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Start or open chat with seller for a given product
  const handleChatWithSeller = async (sellerId) => {
    try {
      const response = await chatAPI.createOrGetConversation(sellerId);
      const conversationId = response.data.conversation.id;
      setChatMessage({ type: 'success', text: 'Opening chat with seller...' });
      setTimeout(() => setChatMessage({ type: '', text: '' }), 1500);
      navigate(`/conversations/${conversationId}`);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Failed to start conversation with seller';
      setChatMessage({ type: 'danger', text: msg });
      setTimeout(() => setChatMessage({ type: '', text: '' }), 3000);
      console.error(err);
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
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          {user?.role === 'buyer' ? 'Buyer Dashboard - All Products' : 'All Products'}
        </h2>
        {user?.role === 'buyer' && (
          <span className="badge bg-primary">Browse and add products to your cart</span>
        )}
      </div>
      
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {chatMessage.text && (
        <div className={`alert alert-${chatMessage.type} alert-dismissible fade show`} role="alert">
          {chatMessage.text}
          <button
            type="button"
            className="btn-close"
            onClick={() => setChatMessage({ type: '', text: '' })}
          ></button>
        </div>
      )}

      {user?.role === 'buyer' && (
        <div className="alert alert-info mb-4">
          <strong>Bienvenue, {user.name} !</strong> Parcourez les produits disponibles et démarrez une conversation avec les vendeurs.
        </div>
      )}

      <div className="row">
        {products.length === 0 ? (
          <div className="col-12">
            <div className="alert alert-info">
              <h5>Aucun produit disponible</h5>
              <p>Il n'y a pas encore de produits sur la marketplace. Revenez plus tard !</p>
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
                  <p className="card-text mb-2">
                    <small className="text-muted">
                      <i className="bi bi-person"></i> Seller: {product.user?.name}
                    </small>
                  </p>
                  {user?.role === 'buyer' && (
                    <button
                      className="btn btn-outline-primary mt-auto"
                      onClick={() => handleChatWithSeller(product.user?.id)}
                      disabled={!product.user}
                    >
                      <i className="bi bi-chat-dots me-1" /> Discuter avec le vendeur
                    </button>
                  )}
                  {user?.role === 'seller' && (
                    <small className="text-muted mt-auto">
                      Passez à « Mes produits » pour gérer vos annonces
                    </small>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;
