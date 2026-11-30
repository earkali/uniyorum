import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const UsernameModal = () => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { completeUsername, needsUsername, currentUser, logout } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username.trim()) {
      setError('Kullanıcı adı boş olamaz');
      setLoading(false);
      return;
    }

    if (username.length < 3) {
      setError('Kullanıcı adı en az 3 karakter olmalıdır');
      setLoading(false);
      return;
    }

    if (username.length > 20) {
      setError('Kullanıcı adı en fazla 20 karakter olabilir');
      setLoading(false);
      return;
    }

    // Sadece harf, rakam ve alt çizgi kabul et
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Kullanıcı adı sadece harf, rakam ve alt çizgi içerebilir');
      setLoading(false);
      return;
    }

    try {
      await completeUsername(username);
    } catch (err) {
      setError('Kullanıcı adı kaydedilirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Sadece Google kullanıcıları için modal göster
  if (!needsUsername || !currentUser || !currentUser.providerData.some(provider => provider.providerId === 'google.com')) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 relative">
        <button
          onClick={logout}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-600 text-xl font-bold focus:outline-none"
          title="Çıkış Yap"
        >
          ×
        </button>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Kullanıcı Adınızı Belirleyin
        </h2>
        <p className="text-gray-600 mb-6">
          Devam etmek için bir kullanıcı adı seçin. Bu kullanıcı adı profilinizde görünecektir.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}
          
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
              Kullanıcı Adı
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Kullanıcı adınızı girin"
              disabled={loading}
              autoFocus
            />
            <p className="text-xs text-gray-500 mt-1">
              Sadece harf, rakam ve alt çizgi kullanabilirsiniz (3-20 karakter)
            </p>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {loading ? 'Kaydediliyor...' : 'Devam Et'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UsernameModal;