import React, { useEffect, useState } from 'react';
import { getAllReviews } from '../services/firestore';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchReviews = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getAllReviews(50);
        setReviews(data);
      } catch (err) {
        if (err.message && err.message.includes('permission')) {
          setError('Yorumlara erişim izniniz yok. Lütfen giriş yaptığınızdan ve hesabınızın doğrulandığından emin olun.');
        } else {
          setError('Yorumlar yüklenemedi. Yorum bulunamadı veya erişim izni yok. Lütfen daha sonra tekrar deneyin.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20">
          <h1 className="text-3xl font-bold text-indigo-900 mb-6 text-center">
            Son Değerlendirmeler
          </h1>
          {loading ? (
            <div className="text-center text-lg text-gray-500 py-12">Yükleniyor...</div>
          ) : error ? (
            <div className="text-center text-red-600 py-12">{error}</div>
          ) : reviews.length === 0 ? (
            <div className="text-center text-gray-500 py-12">Henüz değerlendirme yok veya erişim izni yok.</div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="p-6 bg-gradient-to-r from-blue-100 to-purple-100 rounded-xl border border-blue-200 shadow-md"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">⭐</span>
                    <span className="font-bold text-blue-800 text-lg">
                      {review.rating} / 5
                    </span>
                    <span className="text-gray-500 text-sm ml-auto">
                      {review.createdAt && review.createdAt.toDate ? review.createdAt.toDate().toLocaleString('tr-TR') : ''}
                    </span>
                  </div>
                  <div className="mb-2 text-gray-800 text-base">
                    {review.content}
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm mt-2 items-center">
                    {review.type === 'university' && (review.universityId || review.universityName) && (
                      <Link to={`/university/${review.university?.slug || review.universitySlug || review.universityId}`} className="text-indigo-600 hover:underline font-semibold">
                        🎓 {review.university?.name || review.universityName || 'Üniversite'}
                      </Link>
                    )}
                    {review.type === 'department' && (review.department || review.departmentId) && review.university && (
                      <>
                        <Link 
                          to={`/departments/${review.department?.id || review.departmentId}`} 
                          className="text-purple-600 hover:underline font-semibold"
                        >
                          📚 {review.department?.name || 'Bölüm'}
                        </Link>
                        <span className="text-gray-400">/</span>
                        <Link to={`/university/${review.university.slug || review.university.id}`} className="text-indigo-600 hover:underline font-semibold">
                          🎓 {review.university.name}
                        </Link>
                      </>
                    )}
                    {/* Kullanıcı adı ve linki */}
                    {review.userNickname || review.nickname ? (
                      <Link to={`/user/${review.userNickname || review.nickname}`} className="text-gray-700 hover:underline">
                        @{review.userNickname || review.nickname}
                      </Link>
                    ) : (
                      <span className="text-gray-700">{review.userDisplayName || review.userEmail?.split('@')[0] || 'Kullanıcı'}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reviews; 