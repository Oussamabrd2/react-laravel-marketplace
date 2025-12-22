import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { chatAPI } from '../services/api';

// Conversations list page
// Shows all conversations for the authenticated user

const Conversations = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await chatAPI.getConversations();
        setConversations(response.data.conversations || []);
        } catch (err) {
        console.error(err);
        setError("Échec du chargement des conversations");
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, []);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="d-flex justify-content-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white border-0 d-flex justify-content-between align-items-center">
              <div>
                <h4 className="mb-0">Conversations</h4>
                <small className="text-muted">Discuter avec acheteurs et vendeurs</small>
              </div>
            </div>
            <div className="card-body p-0">
              {error && (
                <div className="alert alert-danger m-3" role="alert">
                  {error}
                </div>
              )}
              {conversations.length === 0 ? (
                <div className="p-4 text-center text-muted">
                  <p className="mb-1 fw-semibold">Aucune conversation pour l'instant</p>
                  <p className="mb-0">Démarrez une conversation depuis une fiche produit pour commencer.</p>
                </div>
              ) : (
                <ul className="list-group list-group-flush">
                  {conversations.map((conv) => {
                    const otherUser = conv.other_user;
                    const lastMessage = conv.last_message;

                    return (
                      <li
                        key={conv.id}
                        className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                      >
                        <Link
                          to={`/conversations/${conv.id}`}
                          className="text-decoration-none flex-grow-1 me-3"
                        >
                          <div className="d-flex align-items-center">
                            <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center me-3" style={{ width: 40, height: 40 }}>
                              <span className="text-primary fw-semibold">
                                {otherUser?.name?.charAt(0)?.toUpperCase() || '?' }
                              </span>
                            </div>
                            <div>
                              <div className="fw-semibold text-dark">
                                {otherUser?.name || 'Utilisateur inconnu'}
                              </div>
                              {lastMessage && (
                                <div className="small text-muted text-truncate" style={{ maxWidth: '260px' }}>
                                  {lastMessage.sender_is_me ? 'Vous : ' : ''}
                                  {lastMessage.content}
                                </div>
                              )}
                            </div>
                          </div>
                        </Link>
                        {lastMessage && (
                          <div className="text-muted small text-nowrap">
                            {new Date(lastMessage.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Conversations;
