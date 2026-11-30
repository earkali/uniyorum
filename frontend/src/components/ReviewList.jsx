import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ReviewList = ({ reviews }) => {
  const { currentUser } = useAuth();
  if (reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">💭</div>
        <h3 className="text-xl font-semibold text-gray-600 mb-2">
          Henüz yorum yok
        </h3>
        <p className="text-gray-500">
          İlk yorumu siz yazın!
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
        💬 Yorumlar ({reviews.length})
      </h3>
      <div className="space-y-4">
        {reviews.map((review) => (
          <div 
            key={review.id} 
            className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold text-blue-600 flex items-center gap-1">
                👤
                {review.userNickname || review.nickname ? (
                  <Link to={`/user/${review.userNickname || review.nickname}`} className="text-blue-700 hover:underline">
                    @{review.userNickname || review.nickname}
                  </Link>
                ) : (
                  <span>{review.user?.nickname || review.user?.username || review.user?.displayName || review.user?.email?.split('@')[0] || review.userId || 'Kullanıcı'}</span>
                )}
              </div>
              <div className="text-yellow-500 text-lg font-bold">
                {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
              </div>
            </div>
            <p className="text-gray-700 leading-relaxed mb-3">{review.content}</p>
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <span className="text-gray-400">📅</span>
              {review.createdAt && (typeof review.createdAt === 'string'
                ? new Date(review.createdAt).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })
                : review.createdAt.toDate ? review.createdAt.toDate().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' }) : '')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewList; 