import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, getDocs, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

const Blog = () => {
  const { userProfile } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, postId: null });
  const [editModal, setEditModal] = useState({ open: false, post: null });

  const fetchPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const postsRef = collection(db, 'blogPosts');
      const q = query(postsRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const data = [];
      querySnapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setPosts(data);
    } catch (err) {
      setError('Blog gönderileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    setFormSuccess('');
    if (!form.title.trim() || !form.content.trim()) {
      setFormError('Başlık ve içerik boş olamaz.');
      setFormLoading(false);
      return;
    }
    try {
      const postsRef = collection(db, 'blogPosts');
      await addDoc(postsRef, {
        title: form.title,
        content: form.content,
        author: userProfile?.nickname || userProfile?.displayName || 'Admin',
        createdAt: serverTimestamp()
      });
      setForm({ title: '', content: '' });
      setFormSuccess('Gönderi başarıyla eklendi!');
      setShowForm(false);
      fetchPosts();
    } catch (err) {
      setFormError('Gönderi eklenemedi.');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-orange-900">Haberler & Blog</h1>
            {userProfile?.role === 'admin' && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg shadow hover:from-orange-700 hover:to-red-700 transition-all duration-300 font-medium"
              >
                {showForm ? 'İptal' : '+ Yeni Gönderi'}
              </button>
            )}
          </div>
          {showForm && userProfile?.role === 'admin' && (
            <form
              onSubmit={handleSubmit}
              className="mb-8 p-6 bg-gradient-to-r from-orange-100 to-red-100 rounded-xl border border-orange-200"
            >
              {formError && <div className="text-red-600 mb-2">{formError}</div>}
              {formSuccess && <div className="text-green-600 mb-2">{formSuccess}</div>}
              <div className="mb-4">
                <label className="block text-sm font-medium text-orange-900 mb-1">Başlık</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-orange-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="Başlık girin"
                  disabled={formLoading}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-orange-900 mb-1">İçerik</label>
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-orange-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 min-h-[120px]"
                  placeholder="İçeriği yazın"
                  disabled={formLoading}
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg shadow hover:from-orange-700 hover:to-red-700 transition-all duration-300 font-medium"
                disabled={formLoading}
              >
                {formLoading ? 'Gönderiliyor...' : 'Gönder'}
              </button>
            </form>
          )}
          {loading ? (
            <div className="text-center text-lg text-gray-500 py-12">Yükleniyor...</div>
          ) : error ? (
            <div className="text-center text-red-600 py-12">{error}</div>
          ) : posts.length === 0 ? (
            <div className="text-center text-gray-500 py-12">Henüz gönderi yok.</div>
          ) : (
            <div className="space-y-8">
              {posts.map((post, idx) => (
                <div
                  key={post.id}
                  className="p-6 bg-gradient-to-r from-orange-100 to-red-100 rounded-xl border border-orange-200 shadow-md group relative transition-transform duration-200 hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">📰</span>
                    <span className="font-bold text-orange-800 text-lg">
                      {post.title}
                    </span>
                    <span className="text-gray-500 text-sm ml-auto">
                      {post.createdAt && post.createdAt.toDate ? post.createdAt.toDate().toLocaleString('tr-TR') : ''}
                    </span>
                  </div>
                  <div className="mb-2 text-gray-800 text-base whitespace-pre-line">
                    {post.content}
                  </div>
                  <div className="text-sm text-gray-500 mt-2 flex items-center gap-2">
                    {post.author && <span>Yazar: <span className="font-semibold text-orange-700">{post.author}</span></span>}
                    {userProfile?.role === 'admin' && (
                      <>
                        <button
                          className="ml-4 text-xs text-orange-600 hover:underline hover:text-orange-800 font-semibold"
                          onClick={() => setEditModal({ open: true, post })}
                        >
                          Düzenle
                        </button>
                        <button
                          className="ml-2 text-xs text-red-600 hover:underline hover:text-red-800 font-semibold"
                          onClick={() => setDeleteModal({ open: true, postId: post.id })}
                        >
                          Sil
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* Silme Onay Modali */}
      {deleteModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full border border-orange-200 animate-fade-in-up">
            <h3 className="text-xl font-bold text-red-700 mb-4 text-center">Gönderiyi Sil</h3>
            <p className="text-gray-700 mb-6 text-center">Bu gönderiyi silmek istediğinizden emin misiniz?</p>
            <div className="flex justify-center gap-4">
              <button
                className="px-6 py-2 rounded-lg bg-gray-200 text-gray-700 font-medium hover:bg-gray-300 transition-all"
                onClick={() => setDeleteModal({ open: false, postId: null })}
                disabled={formLoading}
              >
                Vazgeç
              </button>
              <button
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-orange-600 to-red-600 text-white font-medium shadow hover:from-orange-700 hover:to-red-700 transition-all"
                onClick={async () => {
                  setFormError('');
                  setFormSuccess('');
                  setFormLoading(true);
                  try {
                    const { deleteBlogPost } = await import('../services/firestore');
                    await deleteBlogPost(deleteModal.postId);
                    setFormSuccess('Gönderi silindi.');
                    fetchPosts();
                  } catch (err) {
                    setFormError('Gönderi silinemedi.');
                  } finally {
                    setFormLoading(false);
                    setDeleteModal({ open: false, postId: null });
                  }
                }}
                disabled={formLoading}
              >
                {formLoading ? 'Siliniyor...' : 'Evet, Sil'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Düzenleme Modali */}
      {editModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full border border-orange-200 animate-fade-in-up">
            <h3 className="text-xl font-bold text-orange-700 mb-4 text-center">Gönderiyi Düzenle</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setFormLoading(true);
                setFormError('');
                setFormSuccess('');
                try {
                  const { updateBlogPost } = await import('../services/firestore');
                  await updateBlogPost(editModal.post.id, {
                    title: editModal.post.title,
                    content: editModal.post.content,
                  });
                  setFormSuccess('Gönderi güncellendi.');
                  setEditModal({ open: false, post: null });
                  fetchPosts();
                } catch (err) {
                  setFormError('Gönderi güncellenemedi.');
                } finally {
                  setFormLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-orange-900 mb-1">Başlık</label>
                <input
                  type="text"
                  value={editModal.post.title}
                  onChange={e => setEditModal({ ...editModal, post: { ...editModal.post, title: e.target.value } })}
                  className="w-full px-3 py-2 border border-orange-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                  disabled={formLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-orange-900 mb-1">İçerik</label>
                <textarea
                  value={editModal.post.content}
                  onChange={e => setEditModal({ ...editModal, post: { ...editModal.post, content: e.target.value } })}
                  className="w-full px-3 py-2 border border-orange-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 min-h-[120px]"
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="flex justify-center gap-4 mt-6">
                <button
                  type="button"
                  className="px-6 py-2 rounded-lg bg-gray-200 text-gray-700 font-medium hover:bg-gray-300 transition-all"
                  onClick={() => setEditModal({ open: false, post: null })}
                  disabled={formLoading}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-orange-600 to-red-600 text-white font-medium shadow hover:from-orange-700 hover:to-red-700 transition-all"
                  disabled={formLoading}
                >
                  {formLoading ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
              {formError && <div className="text-red-600 mt-2 text-center">{formError}</div>}
              {formSuccess && <div className="text-green-600 mt-2 text-center">{formSuccess}</div>}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blog; 