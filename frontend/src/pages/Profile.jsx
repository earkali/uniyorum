import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  getUserReviews, 
  updateUserProfile, 
  getUserByNickname, 
  updateReview, 
  deleteReview,
  deleteDepartmentReview,
  getUniversityById,
  getDepartmentById,
  updateDepartmentReview
} from '../services/firestore';

const Profile = () => {
  const { nickname } = useParams(); // URL'den nickname al
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  
  // State'ler
  const [profile, setProfile] = useState(null);
  const [userReviews, setUserReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [about, setAbout] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editingReviewContent, setEditingReviewContent] = useState('');
  const [editingReviewRating, setEditingReviewRating] = useState(1);
  const [deletingReviewId, setDeletingReviewId] = useState(null);
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const { resendVerificationEmail } = useAuth();
  const [emailVerified, setEmailVerified] = useState(null);

  // Eksik üniversite/bölüm bilgilerini getir
  const fetchMissingData = async (reviews) => {
    const updatedReviews = [];
    
    for (const review of reviews) {
      let updatedReview = { ...review };
      
      // Üniversite bilgisi eksikse getir
      if (!review.university && review.universityId) {
        try {
          const universityData = await getUniversityById(review.universityId);
          updatedReview.university = universityData;
        } catch (error) {
          // Üniversite bilgisi alınamadı
        }
      }
      
      // Bölüm yorumlarında üniversite bilgisi eksikse getir
      if (review.department && !review.university && review.department.universityId) {
        try {
          const universityData = await getUniversityById(review.department.universityId);
          updatedReview.university = universityData;
        } catch (error) {
          // Üniversite bilgisi alınamadı
        }
      }
      
      // Bölüm bilgisi eksikse getir
      if (!review.department && review.departmentId) {
        try {
          const departmentData = await getDepartmentById(review.departmentId);
          updatedReview.department = departmentData;
          
          // Bölümün üniversite bilgisini de getir
          if (departmentData && departmentData.universityId) {
            try {
              const universityData = await getUniversityById(departmentData.universityId);
              updatedReview.university = universityData;
            } catch (error) {
              // Üniversite bilgisi alınamadı
            }
          }
        } catch (error) {
          // Bölüm bilgisi alınamadı
        }
      }
      
      updatedReviews.push(updatedReview);
    }
    
    return updatedReviews;
  };

  // Kendi profilim mi yoksa başka kullanıcının profili mi?
  const isOwnProfile = !nickname || (userProfile && userProfile.nickname === nickname);

  // Giriş yapmamış kullanıcılar için erişim kontrolü
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8 bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-blue-100 max-w-md mx-4"
        >
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
            Giriş Gerekli
          </h2>
          <p className="text-gray-600 mb-6">
            Bu profili görüntülemek için giriş yapmanız gerekiyor.
          </p>
          <div className="flex gap-3 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
              className="bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 text-white px-6 py-3 rounded-xl hover:from-gray-800 hover:via-blue-800 hover:to-purple-800 transition-all duration-200 shadow-md font-medium"
            >
              Giriş Yap
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/register')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-md font-medium"
            >
              Kayıt Ol
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError('');

        // Auth state'ini güncelle (emailVerified için)
        if (currentUser && currentUser.reload) {
          await currentUser.reload();
          setEmailVerified(currentUser.emailVerified); // GÜNCELLE
        }

        if (isOwnProfile) {
          // Kendi profilim - AuthContext'ten kullanıcı bilgilerini al
          if (!userProfile) {
            navigate('/login');
            return;
          }
          
          // Profil bilgilerini güncelle
          setProfile(userProfile);
          setAbout(userProfile.about || '');
          
          // Kendi yorumlarımı getir
          try {
            const reviews = await getUserReviews(currentUser.uid);
            // Eksik üniversite/bölüm bilgilerini getir
            const reviewsWithData = await fetchMissingData(reviews);
            setUserReviews(reviewsWithData);
          } catch (error) {
            setUserReviews([]);
          }
        } else {
          // Başka kullanıcının profili
          if (!nickname || nickname === 'undefined') {
            setError('Geçersiz kullanıcı adı.');
            return;
          }
          try {
            const data = await getUserByNickname(nickname);
            setProfile(data);
            setAbout(data.about || '');
            // Eksik üniversite/bölüm bilgilerini getir
            const reviewsWithData = await fetchMissingData(data.reviews || []);
            setUserReviews(reviewsWithData);
          } catch (error) {
            setError(`Kullanıcı profili alınamadı: ${error.message}`);
          }
        }
      } catch (err) {
        setError(isOwnProfile ? 'Profil bilgileri yüklenemedi' : 'Kullanıcı profili alınamadı.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [nickname, userProfile, isOwnProfile, navigate, currentUser.uid]);

  // Yorum durumu fonksiyonları
  const getStatusText = (status) => {
    switch (status) {
      case 'PENDING':
        return 'Bekliyor';
      case 'APPROVED':
        return 'Onaylandı';
      case 'REJECTED':
        return 'Reddedildi';
      default:
        return 'Bilinmiyor';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-200 text-amber-800 border-amber-300';
      case 'APPROVED':
        return 'bg-emerald-200 text-emerald-800 border-emerald-300';
      case 'REJECTED':
        return 'bg-red-200 text-red-800 border-red-300';
      default:
        return 'bg-gray-200 text-gray-800 border-gray-300';
    }
  };

  // Hakkında kısmı düzenleme
  const handleAboutSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      const updated = await updateUserProfile(currentUser.uid, { about });
      setProfile((prev) => ({ ...prev, about: updated.about }));
      setEditMode(false);
      setSuccess(true);
    } catch (err) {
      setError('Hakkında kısmı güncellenemedi.');
    } finally {
      setSaving(false);
      setTimeout(() => setSuccess(false), 2000);
    }
  };

  // Yorum düzenleme/silme fonksiyonları
  const handleDeleteReview = async (reviewId, reviewType) => {
    try {
      if (reviewType === 'department') {
        await deleteDepartmentReview(reviewId);
      } else {
        await deleteReview(reviewId);
      }
      setDeletingReviewId(null);
      setUserReviews(prev => prev.filter(r => r.id !== reviewId));
      if (!isOwnProfile) {
        setProfile(prev => ({
          ...prev,
          reviews: prev.reviews.filter(r => r.id !== reviewId)
        }));
      }
    } catch (err) {
      setError('Yorum silinemedi.');
    }
  };

  const handleEditReview = (review) => {
    setEditingReviewId(review.id);
    setEditingReviewContent(review.content);
    setEditingReviewRating(review.rating);
  };

  const handleCancelEditReview = () => {
    setEditingReviewId(null);
    setEditingReviewContent('');
    setEditingReviewRating(1);
  };

  const handleSaveEditReview = async (review) => {
    try {
      // Bölüm yorumu mu üniversite yorumu mu kontrol et
      if (review.departmentId) {
        // Bölüm yorumu güncelle
        const updated = await updateDepartmentReview({ 
          id: review.id, 
          content: editingReviewContent, 
          rating: editingReviewRating 
        });
      } else {
        // Üniversite yorumu güncelle
        const updated = await updateReview({ 
          id: review.id, 
          content: editingReviewContent, 
          rating: editingReviewRating 
        });
      }
      
      // Yorumları güncelle
      setUserReviews(prev => prev.map(r => r.id === review.id ? { ...r, content: editingReviewContent, rating: editingReviewRating } : r));
      if (!isOwnProfile) {
        setProfile(prev => ({
          ...prev,
          reviews: prev.reviews.map(r => r.id === review.id ? { ...r, content: editingReviewContent, rating: editingReviewRating } : r)
        }));
      }
      handleCancelEditReview();
    } catch (err) {
      setError('Yorum güncellenemedi.');
    }
  };

  // E-posta doğrulama uyarısı ve butonu
  const renderEmailVerifyWarning = () => (
    <div className="bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 border border-blue-900 text-white rounded-lg p-3 mb-4 flex flex-col sm:flex-row items-center gap-2">
      <span className="text-base font-semibold flex-1 pl-4">
        E-posta adresiniz doğrulanmamış. <span className="hidden sm:inline">Lütfen e-posta adresinizi doğrulayın.</span>
      </span>
      <div className="flex flex-col items-end gap-1 w-fit">
        <button
          className={`px-3 py-1 rounded-md text-sm font-semibold transition
            ${verifyMsg
              ? (verifyMsg.includes('gönderilemedi')
                  ? 'bg-white text-blue-900 border border-yellow-400'
                  : 'bg-white text-green-700 border border-green-400')
              : 'bg-white text-blue-900 hover:bg-gray-100 border border-blue-900'}
          `}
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
          disabled={verifyLoading || !!verifyMsg}
        >
          {verifyLoading
            ? 'Gönderiliyor...'
            : verifyMsg
              ? verifyMsg
              : 'Doğrulama E-postası Gönder'}
        </button>
      </div>
    </div>
  );

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
        <p className="text-orange-700 font-medium">Yükleniyor...</p>
      </motion.div>
    </div>
  );
  
  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center p-8 text-red-500 bg-white rounded-xl shadow-lg"
      >
        {error}
      </motion.div>
    </div>
  );
  
  if (!profile) return (
    <div className="min-h-screen flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center p-8 text-orange-700 bg-white rounded-xl shadow-lg"
      >
        Profil bulunamadı.
      </motion.div>
    </div>
  );

  const displayName = profile.nickname || profile.displayName || profile.username || 'Kullanıcı';
  const reviews = isOwnProfile ? userReviews : (profile.reviews || []);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto p-4 max-w-4xl">

        
        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6 shadow-md"
          >
            {error}
          </motion.div>
        )}

        {/* Kullanıcı Bilgileri */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 mb-8 border border-blue-100"
        >
          <div className="flex items-center gap-6 mb-6">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center text-4xl font-bold text-white shadow-lg"
            >
              {displayName[0].toUpperCase()}
            </motion.div>
            <div>
              <h2 className="text-3xl font-bold flex items-center gap-3 bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
                @{displayName}
              </h2>
              {!isOwnProfile && (
                <p className="text-blue-600 font-medium">Kullanıcı</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl border border-blue-200"
            >
              <p className="text-blue-700 font-medium mb-1">Kullanıcı Adı:</p>
              <p
                className="font-bold text-gray-800"
                style={{
                  lineHeight: "1.8",
                  overflow: "visible",
                  paddingBottom: "6px",
                  fontFamily: "Arial, Helvetica, sans-serif",
                  fontSize: "1.25rem",
                  display: "inline-block",
                  verticalAlign: "bottom"
                }}
              >
                {displayName}
              </p>
            </motion.div>
            
            {isOwnProfile && (
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl border border-blue-200"
              >
                <p className="text-blue-700 font-medium mb-1">E-posta:</p>
                <p className="font-bold text-gray-800">{profile.email}</p>
              </motion.div>
            )}

            {/* Kayıt Tarihi - Sadece Görüntüleme */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl border border-blue-200"
            >
              <p className="text-blue-700 font-medium flex items-center gap-2 mb-1">
                Kayıt Tarihi:
              </p>
              <p className="font-bold text-gray-800">
                {(() => {
                  try {
                    if (profile.createdAt === null || profile.createdAt === undefined) {
                      return 'Kayıt tarihi yükleniyor...';
                    }
                    if (profile.createdAt) {
                      let createdAt;
                      if (typeof profile.createdAt === 'string' || typeof profile.createdAt === 'number') {
                        createdAt = new Date(profile.createdAt);
                      } else if (profile.createdAt.toDate) {
                        createdAt = profile.createdAt.toDate();
                      }
                      if (createdAt && !isNaN(createdAt.getTime())) {
                        return createdAt.toLocaleDateString('tr-TR');
                      }
                    }
                    return 'Bilinmiyor';
                  } catch (error) {
                    return 'Bilinmiyor';
                  }
                })()}
              </p>
            </motion.div>
          </div>

          {/* Hakkında Kısmı */}
          <div className="mt-8">
            <h3 className="font-bold text-xl mb-4 text-blue-700">Hakkında</h3>
            {isOwnProfile && editMode ? (
              <motion.form 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleAboutSave} 
                className="space-y-4"
              >
                <textarea
                  className="w-full border border-blue-300 rounded-xl p-4 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  value={about}
                  onChange={e => setAbout(e.target.value)}
                  maxLength={500}
                  placeholder="Kendiniz hakkında bir şeyler yazın..."
                />
                <div className="flex gap-3">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit" 
                    className="bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 text-white px-6 py-2 rounded-xl hover:from-gray-800 hover:via-blue-800 hover:to-purple-800 transition-all duration-200 shadow-md font-medium" 
                    disabled={saving}
                  >
                    {saving ? 'Kaydediliyor...' : 'Kaydet'}
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="button" 
                    className="bg-gradient-to-r from-gray-400 to-gray-500 text-white px-6 py-2 rounded-xl hover:from-gray-500 hover:to-gray-600 transition-all duration-200 shadow-md font-medium" 
                    onClick={() => { setEditMode(false); setAbout(profile.about || ''); }}
                  >
                    İptal
                  </motion.button>
                </div>
                {success && (
                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-emerald-600 font-medium"
                  >
                    Kaydedildi!
                  </motion.span>
                )}
              </motion.form>
            ) : (
              <div className="flex items-center gap-3">
                <p className="text-gray-700 bg-blue-50 p-4 rounded-xl border border-blue-200 flex-1">
                  {profile.about || 'Henüz bir açıklama eklenmemiş.'}
                </p>
                {isOwnProfile && (
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setEditMode(true)} 
                    className="text-blue-600 hover:text-blue-700 font-medium px-4 py-2 bg-blue-100 rounded-lg hover:bg-blue-200 transition-all duration-200"
                  >
                    Düzenle
                  </motion.button>
                )}
              </div>
            )}
          </div>
        </motion.div>
        {isOwnProfile && emailVerified === false && !loading && renderEmailVerifyWarning()}

        {/* Yorumlar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-blue-100"
        >
          <h2 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
            {isOwnProfile ? 'Yorumlarım' : 'Yaptığı Yorumlar'} ({reviews.length})
          </h2>
          
          {reviews.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center p-12 text-blue-600 bg-blue-50 rounded-xl border border-blue-200"
            >
              <div className="text-6xl mb-4">📝</div>
              <p className="text-lg font-medium">
                {isOwnProfile ? 'Henüz yorum yapmamışsınız.' : 'Henüz yorum yapmamış.'}
              </p>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review, index) => (
                <motion.div 
                  key={review.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  className={`border-2 rounded-xl p-6 cursor-pointer ${
                    review.status === 'APPROVED' ? 'bg-emerald-50 border-emerald-200 shadow-emerald-100' : 
                    review.status === 'REJECTED' ? 'bg-red-50 border-red-200 shadow-red-100' : 
                    'bg-amber-50 border-amber-200 shadow-amber-100'
                  } shadow-lg`}
                  onClick={() => {
                    if (review.university && review.type === 'university') {
                      // Slug varsa slug kullan, yoksa ID kullan
                      const identifier = review.university.slug || review.university.id;
                      navigate(`/university/${identifier}`);
                    } else if (review.department && review.type === 'department') {
                      navigate(`/departments/${review.department.id}`);
                    } else if (review.universityId) {
                      // Üniversite bilgisi yoksa ID ile yönlendir
                      navigate(`/university/${review.universityId}`);
                    } else if (review.departmentId) {
                      navigate(`/departments/${review.departmentId}`);
                    }
                  }}
                >
                  {isOwnProfile && (
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-bold border ${getStatusColor(review.status)}`}>
                          {getStatusText(review.status)}
                        </span>
                        <span className="text-sm text-orange-600 font-medium">
                          {(() => {
                            let d = review.createdAt;
                            if (!d) return '';
                            if (typeof d === 'string' || typeof d === 'number') {
                              d = new Date(d);
                            } else if (d.toDate) {
                              d = d.toDate();
                            }
                            return !isNaN(d.getTime()) ? d.toLocaleDateString('tr-TR') : '';
                          })()}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {isOwnProfile && editingReviewId === review.id ? (
                    <motion.form 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onSubmit={e => { e.preventDefault(); handleSaveEditReview(review); }} 
                      className="space-y-4"
                    >
                      <textarea
                        className="w-full border border-orange-300 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                        value={editingReviewContent}
                        onChange={e => setEditingReviewContent(e.target.value)}
                        maxLength={1000}
                        required
                      />
                      <div className="flex items-center gap-3">
                        <span className="text-orange-700 font-medium">Puan:</span>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={editingReviewRating}
                          onChange={e => setEditingReviewRating(Number(e.target.value))}
                          className="border border-orange-300 rounded-lg w-20 p-2 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                          required
                        />
                      </div>
                      <div className="flex gap-3">
                        <motion.button 
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          type="submit" 
                          className="bg-gradient-to-r from-orange-500 to-amber-500 text-white px-4 py-2 rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-200 shadow-md font-medium"
                        >
                          Kaydet
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          type="button" 
                          className="bg-gradient-to-r from-gray-400 to-gray-500 text-white px-4 py-2 rounded-xl hover:from-gray-500 hover:to-gray-600 transition-all duration-200 shadow-md font-medium" 
                          onClick={handleCancelEditReview}
                        >
                          İptal
                        </motion.button>
                      </div>
                    </motion.form>
                  ) : (
                    <>
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex-1">
                          <span className="font-bold text-lg">
                            {review.department ? (
                              <div>
                                <Link to={`/departments/${review.department.id}`} className="text-orange-600 hover:text-orange-700 hover:underline transition-colors duration-200">
                                  {review.department.name}
                                </Link>
                                {review.university && (
                                  <div className="text-sm text-gray-500 mt-1">
                                    <Link to={`/university/${review.university.slug || review.university.id}`} className="hover:text-orange-600 hover:underline">
                                      {review.university.name}
                                    </Link>
                                  </div>
                                )}
                              </div>
                            ) : review.university ? (
                              <Link to={`/university/${review.university.slug || review.university.id}`} className="text-orange-600 hover:text-orange-700 hover:underline transition-colors duration-200">
                                {review.university.name}
                              </Link>
                            ) : review.universityId ? (
                              <span className="text-orange-600">
                                {review.university ? (
                                  <Link to={`/university/${review.university.slug || review.university.id}`} className="text-orange-600 hover:text-orange-700 hover:underline transition-colors duration-200">
                                    {review.university.name}
                                  </Link>
                                ) : (
                                  `Üniversite (ID: ${review.universityId})`
                                )}
                              </span>
                            ) : review.departmentId ? (
                              <span className="text-orange-600">
                                {review.department ? (
                                  <div>
                                    <Link to={`/departments/${review.department.id}`} className="text-orange-600 hover:text-orange-700 hover:underline transition-colors duration-200">
                                      {review.department.name}
                                    </Link>
                                    {review.university && (
                                      <div className="text-sm text-gray-500 mt-1">
                                        <Link to={`/university/${review.university.slug || review.university.id}`} className="hover:text-orange-600 hover:underline">
                                          {review.university.name}
                                        </Link>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  `Bölüm (ID: ${review.departmentId})`
                                )}
                              </span>
                            ) : (
                              <span className="text-gray-600">Yorum</span>
                            )}
                          </span>
                          {review.department && !review.university && review.department.universityId && (
                            <div className="text-sm text-gray-500 mt-1">
                              <span className="text-gray-500">Üniversite bilgisi yükleniyor...</span>
                            </div>
                          )}
                        </div>
                        <span className="text-2xl text-amber-500">{'★'.repeat(review.rating)}</span>
                      </div>
                      <p className="text-gray-800 mb-4 text-lg leading-relaxed">{review.content}</p>
                      <div className="text-sm text-orange-600 font-medium">
                        {(() => {
                          let d = review.createdAt;
                          if (!d) return '';
                          if (typeof d === 'string' || typeof d === 'number') {
                            d = new Date(d);
                          } else if (d.toDate) {
                            d = d.toDate();
                          }
                          return !isNaN(d.getTime()) ? d.toLocaleString('tr-TR') : '';
                        })()}
                      </div>
                      
                      {isOwnProfile && (
                        <div className="flex gap-3 mt-4">
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingReviewId(review.id);
                            }} 
                            className="text-red-600 hover:text-red-700 font-medium px-3 py-1 bg-red-100 rounded-lg hover:bg-red-200 transition-all duration-200"
                          >
                            Sil
                          </motion.button>
                        </div>
                      )}
                    </>
                  )}
                  
                  {isOwnProfile && review.rejectionReason && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-red-100 border border-red-200 rounded-xl p-4 mt-4"
                    >
                      <p className="text-red-800 text-sm font-medium">
                        <strong>Red Sebebi:</strong> {review.rejectionReason}
                      </p>
                    </motion.div>
                  )}
                  
                  {isOwnProfile && review.status === 'PENDING' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-4 bg-blue-100 border border-blue-200 rounded-xl"
                    >
                      <p className="text-blue-800 text-sm font-medium">
                        <strong>Bilgi:</strong> Yorumunuz admin onayı bekliyor. Onaylandıktan sonra herkese görünür olacaktır.
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Yorum Silme Modal */}
        <AnimatePresence>
          {deletingReviewId && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
            >
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-white p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4 border border-orange-200"
              >
                <h3 className="text-2xl font-bold mb-4 text-center text-orange-700">Yorumu Sil</h3>
                <p className="mb-6 text-center text-gray-700">Bu yorumu silmek istediğinizden emin misiniz?</p>
                <div className="flex justify-center gap-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setDeletingReviewId(null)}
                    className="bg-gradient-to-r from-gray-400 to-gray-500 text-white px-6 py-3 rounded-xl hover:from-gray-500 hover:to-gray-600 transition-all duration-200 shadow-md font-medium"
                  >
                    Hayır
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      const review = userReviews.find(r => r.id === deletingReviewId);
                      handleDeleteReview(deletingReviewId, review?.type);
                    }}
                    className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-md font-medium"
                  >
                    Evet
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Profile; 