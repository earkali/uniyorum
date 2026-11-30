import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createReview } from '../services/firestore';
import { motion } from 'framer-motion';
import { sanitizeInput, validateInput } from '../utils/sanitize';
import { checkRateLimit, getLimitMessage } from '../utils/rateLimit';

export function EmailVerifyWarning({ resendVerificationEmail }) {
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  return (
    <div className="bg-yellow-100 border border-yellow-300 text-yellow-800 rounded-xl p-4 mb-6 flex flex-col sm:flex-row items-center gap-4">
      <div className="flex-1">
        <strong>E-posta adresiniz doğrulanmamış.</strong> Lütfen e-posta adresinizi doğrulayın. Doğrulama yapmadan yorum ekleyemezsiniz.
      </div>
      <button
        className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-lg shadow hover:from-yellow-500 hover:to-orange-500 font-medium"
        onClick={async () => {
          setVerifyLoading(true);
          setVerifyMsg('');
          try {
            await resendVerificationEmail();
            setVerifyMsg('Doğrulama e-postası gönderildi!');
          } catch (e) {
            setVerifyMsg('E-posta gönderilemedi. Lütfen tekrar deneyin.');
          } finally {
            setVerifyLoading(false);
          }
        }}
        disabled={verifyLoading}
      >
        {verifyLoading ? 'Gönderiliyor...' : 'Doğrulama E-postası Gönder'}
      </button>
      {verifyMsg && <span className="text-sm text-green-700 font-medium mt-2">{verifyMsg}</span>}
    </div>
  );
}

const ReviewForm = ({ universityId }) => {
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const { userProfile, resendVerificationEmail } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userProfile) {
      setError('Yorum yazmak için giriş yapmalısınız');
      return;
    }

    const userIdentifier = userProfile.uid || 'anonymous';
    if (!checkRateLimit('review', userIdentifier)) {
      setError(getLimitMessage('review', userIdentifier));
      return;
    }

    if (!content.trim()) {
      setError('Yorum içeriği boş olamaz');
      return;
    }
    
    if (!validateInput(content, 1000)) {
      setError('Yorum içeriği güvenlik kontrolünden geçemedi. Lütfen sadece harf, rakam ve temel noktalama işaretleri kullanın.');
      return;
    }
    
    const sanitizedContent = sanitizeInput(content.trim());
    
    if (sanitizedContent.length < 10) {
      setError('Yorum en az 10 karakter olmalıdır');
      return;
    }

    try {
      const response = await createReview({
        universityId,
        content: sanitizedContent,
        rating
      });
      
      setSuccess(response.message || 'Yorumunuz admin onayına gönderildi.');
      setContent('');
      setRating(5);
      setError('');
      setShowEmailVerification(false);
      
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      if (err.message && err.message.includes('e-posta adresinizi doğrulamanız')) {
        setError('Yorum yapabilmek için e-posta adresinizi doğrulamanız gerekiyor. Lütfen e-posta kutunuzu kontrol edin.');
        setShowEmailVerification(true);
      } else {
        setError(err.message || 'Yorum gönderilemedi. Lütfen tekrar deneyin.');
        setShowEmailVerification(false);
      }
      setSuccess('');
    }
  };

  const handleResendVerification = async () => {
    try {
      await resendVerificationEmail();
      setError('Doğrulama e-postası tekrar gönderildi. Lütfen e-posta kutunuzu kontrol edin.');
      setShowEmailVerification(false);
    } catch (err) {
      setError('Doğrulama e-postası gönderilemedi. Lütfen daha sonra tekrar deneyin.');
    }
  };

  return (
    <motion.div 
      className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-6 mb-6 border border-white/20"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.h3 
        className="text-2xl font-bold text-gray-900 mb-6 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        ✨ Yorum Ekle
      </motion.h3>
      
      {userProfile ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {error && (
            <motion.div 
              className="text-red-600 bg-red-50 p-4 rounded-xl border border-red-200 mb-4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">⚠️</span>
                <span className="font-medium">{error}</span>
              </div>
              
              {/* Email doğrulama seçenekleri */}
              {showEmailVerification && (
                <motion.div 
                  className="mt-3 pt-3 border-t border-red-200"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                >
                  <p className="text-sm text-red-700 mb-2">
                    E-posta adresinizi doğrulamak için:
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <motion.button
                      onClick={handleResendVerification}
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      📧 Doğrulama E-postası Gönder
                    </motion.button>
                    <motion.button
                      onClick={() => setShowEmailVerification(false)}
                      className="px-4 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors duration-200"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      ❌ Kapat
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
          
          {success && (
            <motion.div 
              className="text-green-600 bg-green-50 p-4 rounded-xl border border-green-200 mb-4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">✅</span>
                <span className="font-medium">{success}</span>
              </div>
            </motion.div>
          )}
          
          <motion.form onSubmit={handleSubmit} className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ⭐ Puanınız
              </label>
              <motion.select 
                value={rating} 
                onChange={(e) => setRating(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                whileFocus={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                {[1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num} Yıldız</option>
                ))}
              </motion.select>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">
                💭 Yorumunuz
              </label>
              <motion.textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm resize-none"
                rows="4"
                placeholder="Bu üniversite hakkında deneyimlerinizi paylaşın..."
                required
                whileFocus={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              />
            </motion.div>
            
            <motion.button 
              type="submit" 
              className="w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 transition-all duration-300 shadow-lg hover:shadow-xl"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.0 }}
            >
              🚀 Yorumu Gönder
            </motion.button>
          </motion.form>
          
          {/* Bilgi mesajı sadece yorum başarıyla gönderildikten ve onay beklerken gösterilsin */}
          
        </motion.div>
      ) : (
        <motion.div 
          className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl text-center border border-blue-200"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="text-blue-600 text-4xl mb-3">🔐</div>
          <p className="text-gray-700 mb-4 font-medium">Yorum yazmak için giriş yapmalısınız</p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link 
              to="/login" 
              className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              🔑 Giriş Yap
            </Link>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ReviewForm; 