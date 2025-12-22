import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { chatAPI } from '../services/api';

// Single chat page
// Shows messages for a specific conversation and allows sending new messages

const Chat = () => {
  const { id } = useParams();
  const conversationId = id;

  const [messages, setMessages] = useState([]);
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [content, setContent] = useState('');

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const fetchMessages = async () => {
    try {
      setError('');
      const response = await chatAPI.getMessages(conversationId);
      setConversation(response.data.conversation);
      setMessages(response.data.messages || []);
      setTimeout(scrollToBottom, 100);
    } catch (err) {
      console.error(err);
      setError("Échec du chargement des messages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    // Optionally, we could poll for new messages every few seconds
    const interval = setInterval(fetchMessages, 7000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSending(true);
    setError('');

    try {
      await chatAPI.sendMessage({ conversation_id: conversationId, content });
      setContent('');
      // Reload messages after sending
      fetchMessages();
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'Failed to send message';
      setError(msg);
    } finally {
      setSending(false);
    }
  };

  const currentUserId = (() => {
    try {
      const stored = localStorage.getItem('user');
      if (!stored) return null;
      return JSON.parse(stored).id;
    } catch {
      return null;
    }
  })();

  const getOtherUser = () => {
    if (!conversation) return null;
    if (!conversation.buyer || !conversation.seller) return null;
    return currentUserId === conversation.buyer.id
      ? conversation.seller
      : conversation.buyer;
  };

  const otherUser = getOtherUser();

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
          <div className="card chat-card shadow-sm border-0">
            <div className="card-header bg-white border-0 d-flex align-items-center">
              <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center me-3" style={{ width: 44, height: 44 }}>
                <span className="text-primary fw-semibold">
                  {otherUser?.name?.charAt(0)?.toUpperCase() || '?'}
                </span>
              </div>
              <div>
                <h5 className="mb-0">{otherUser?.name || 'Conversation'}</h5>
                <small className="text-muted">
                  {otherUser?.role ? (otherUser.role === 'seller' ? 'Vendeur' : (otherUser.role === 'buyer' ? 'Acheteur' : otherUser.role)) : ''}
                </small>
              </div>
            </div>

            <div className="card-body chat-messages-container">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {messages.length === 0 ? (
                <div className="text-center text-muted mt-4">
                  <p className="mb-1 fw-semibold">Aucun message pour le moment</p>
                  <p className="mb-0">Dites bonjour pour démarrer la conversation.</p>
                </div>
              ) : (
                <div className="chat-messages">
                  {messages.map((msg) => {
                    const isMine = msg.sender_id === currentUserId;
                    return (
                      <div
                        key={msg.id}
                        className={`d-flex mb-2 ${isMine ? 'justify-content-end' : 'justify-content-start'}`}
                      >
                        <div
                          className={`chat-bubble ${
                            isMine ? 'chat-bubble-mine' : 'chat-bubble-theirs'
                          }`}
                        >
                          <div className="small">{msg.content}</div>
                          <div className="chat-timestamp small text-muted mt-1">
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            <div className="card-footer bg-white border-0 chat-input-footer">
              <form onSubmit={handleSend} className="d-flex align-items-center gap-2">
                <input
                  type="text"
                  className="form-control chat-input"
                  placeholder="Tapez un message..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  disabled={sending}
                />
                <button
                  type="submit"
                  className="btn btn-primary px-3 d-flex align-items-center"
                  disabled={sending || !content.trim()}
                >
                  <i className="bi bi-send-fill me-1" />
                  {sending ? 'Envoi...' : 'Envoyer'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
