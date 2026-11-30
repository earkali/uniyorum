import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDepartmentById, getAssociateProgramById, getDepartmentReviews, createDepartmentReview, getUniversityById } from '../services/firestore';
import { FaStar, FaThumbsUp, FaThumbsDown, FaEdit, FaTrash, FaReply, FaFlag, FaUser, FaCalendar, FaUniversity } from 'react-icons/fa';
import { MdSchool } from 'react-icons/md';

const DepartmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, resendVerificationEmail } = useAuth();
  const [program, setProgram] = useState(null);
  const [university, setUniversity] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [programType, setProgramType] = useState(''); // 'lisans' veya 'onlisans'
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      try {
        let programData;
        
        // Önce departments collection'ından dene
        try {
          programData = await getDepartmentById(id);
          setProgramType('lisans');
        } catch (error) {
          // Departments'da bulunamazsa associatePrograms'dan dene
          try {
            programData = await getAssociateProgramById(id);
            setProgramType('onlisans');
          } catch (assocError) {
            throw new Error('Program bulunamadı');
          }
        }
        
        // Üniversite bilgisini al
        if (programData.universityId) {
          try {
            const universityData = await getUniversityById(programData.universityId);
            setUniversity(universityData);
          } catch (uniError) {
            console.error('Üniversite bilgisi alınamadı:', uniError);
          }
        }
        
        const revData = await getDepartmentReviews(id);
        setProgram(programData);
        setReviews(revData);
      } catch (err) {
        setError('Program veya yorumlar yüklenemedi.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      setError('Yorum yazmak için giriş yapmalısınız');
      return;
    }

    try {
      const response = await createDepartmentReview({ content, rating, departmentId: id });
      
      // Başarı mesajını göster
      setSuccess(response.message || 'Yorumunuz admin onayına gönderildi.');
      setContent('');
      setRating(5);
      setError('');
      setShowEmailVerification(false);
      
      // 3 saniye sonra başarı mesajını kaldır
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      // Email doğrulama hatası kontrolü
      if (err.message && err.message.includes('e-posta adresinizi doğrulamanız')) {
        setError('Yorum yapabilmek için e-posta adresinizi doğrulamanız gerekiyor. Lütfen e-posta kutunuzu kontrol edin.');
        setShowEmailVerification(true);
      } else {
        setError(err.message || 'Yorum eklenemedi. Lütfen tekrar deneyin.');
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4 animate-spin"></div>
          <p className="text-gray-600 text-lg">Program yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Program Bulunamadı</h1>
          <p className="text-gray-600 mb-6">{error || 'Aradığınız program bulunamadı.'}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-3 text-base text-gray-700">
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors font-medium">
                Ana Sayfa
              </Link>
            </li>
            <li className="text-gray-500">/</li>
            {university && (
              <>
                <li>
                  <Link to={`/university/${university.slug}`} className="hover:text-blue-600 transition-colors font-medium">
                    {university.name}
                  </Link>
                </li>
                <li className="text-gray-500">/</li>
              </>
            )}
            <li className="text-gray-900 font-semibold">{program.name}</li>
          </ol>
        </nav>

        {/* Program Header */}
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 mb-6 sm:mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 sm:gap-6">
            {/* Üniversite Logosu */}
            <div className="flex-shrink-0">
              {university && university.logo ? (
                <img
                  src={university.logo.startsWith('http') ? university.logo : 
                       university.logo.startsWith('/') ? university.logo : 
                       `/universite_logolari/${university.logo}`}
                  alt={`${university.name} logosu`}
                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-lg border border-gray-200"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                  <MdSchool className="text-gray-400 text-lg sm:text-2xl" />
                </div>
              )}
            </div>

            {/* Program Bilgileri */}
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2 flex-wrap">
                {program.name}
                <span className={`text-[10px] sm:text-xs font-semibold px-2 sm:px-2.5 py-0.5 rounded-full ${
                  programType === 'lisans' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-orange-100 text-orange-800'
                }`} style={{lineHeight:'1.2'}}>
                  {programType === 'lisans' ? 'LİSANS' : 'ÖNLİSANS'}
                </span>
                {university && (
                  <span className="bg-blue-100 text-blue-800 text-[10px] sm:text-xs font-semibold px-2 sm:px-2.5 py-0.5 rounded-full" style={{lineHeight:'1.2'}}>
                    {university.location || 'Türkiye'}
                  </span>
                )}
              </h1>
              
              {university && (
                <div className="flex items-center gap-2 text-gray-600 mb-3 sm:mb-4">
                  <Link 
                    to={`/university/${university.slug}`}
                    className="text-blue-600 hover:text-blue-800 font-medium transition-colors text-sm sm:text-base"
                  >
                    {university.name}
                  </Link>
                </div>
              )}

              {/* Program İstatistikleri */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4 sm:mt-6">
                <div className="text-center">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold text-blue-600">{reviews.length}</div>
                  <div className="text-xs sm:text-sm text-gray-600">Değerlendirme</div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold text-green-600">
                    {reviews.length > 0 
                      ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
                      : '-'
                    }
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600">Ortalama Puan</div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold text-orange-600">
                    {programType === 'lisans' ? '4' : '2'}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600">Yıl</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg mb-6 sm:mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-4 sm:space-x-6 md:space-x-8 px-4 sm:px-6">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Genel Bakış
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm ${
                  activeTab === 'reviews'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Değerlendirmeler ({reviews.length})
              </button>
            </nav>
          </div>

          <div className="p-4 sm:p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Program Bilgileri</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex justify-between">
                        <span>Program Türü:</span>
                        <span className="font-medium">
                          {programType === 'lisans' ? 'Lisans' : 'Önlisans'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Süre:</span>
                        <span className="font-medium">
                          {programType === 'lisans' ? '4 Yıl' : '2 Yıl'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Eğitim Dili:</span>
                        <span className="font-medium">Türkçe</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">İletişim</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      {university && (
                        <>
                          <div className="flex justify-between">
                            <span>Üniversite:</span>
                            <span className="font-medium">{university.name}</span>
                          </div>
                          {university.location && (
                            <div className="flex justify-between">
                              <span>Konum:</span>
                              <span className="font-medium">{university.location}</span>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {/* Yorum Formu */}
                {currentUser && (
                  <div className="bg-gray-50 rounded-xl p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Değerlendirme Yap</h3>
                    
                    {success && (
                      <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                        {success}
                      </div>
                    )}
                    
                    {error && (
                      <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                        {error}
                        {showEmailVerification && (
                          <button
                            onClick={handleResendVerification}
                            className="ml-2 text-blue-600 hover:text-blue-800 underline"
                          >
                            Doğrulama e-postası gönder
                          </button>
                        )}
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Puanınız
                        </label>
                        <div className="flex items-center space-x-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className={`text-2xl ${
                                star <= rating ? 'text-yellow-400' : 'text-gray-300'
                              } hover:text-yellow-400 transition-colors`}
                            >
                              <FaStar />
                            </button>
                          ))}
                          <span className="text-sm text-gray-600 ml-2">{rating}/5</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Yorumunuz
                        </label>
                        <textarea
                          value={content}
                          onChange={(e) => setContent(e.target.value)}
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Bu program hakkında deneyimlerinizi paylaşın..."
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
                      >
                        Değerlendirme Gönder
                      </button>
                    </form>
                  </div>
                )}

                {/* Mevcut Yorumlar */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Değerlendirmeler ({reviews.length})
                  </h3>
                  
                  {reviews.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="text-gray-400 text-6xl mb-4">📝</div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">Henüz Değerlendirme Yok</h3>
                      <p className="text-gray-600 mb-6">
                        Bu program için henüz değerlendirme yapılmamış. İlk değerlendirmeyi sen yap!
                      </p>
                      {!currentUser && (
                        <Link
                          to="/login"
                          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 inline-block"
                        >
                          Giriş Yap ve Değerlendir
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((review) => (
                        <div key={review.id} className="bg-gray-50 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                <FaUser className="text-white text-sm" />
                              </div>
                              <span className="font-medium text-gray-900">
                                {review.userNickname || 'Anonim'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FaStar
                                  key={star}
                                  className={`text-sm ${
                                    star <= review.rating ? 'text-yellow-400' : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-gray-700 mb-2">{review.content}</p>
                          <div className="flex items-center justify-between text-sm text-gray-500">
                            <span>{review.createdAt?.toDate?.()?.toLocaleDateString('tr-TR') || 'Tarih bilgisi yok'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepartmentDetail; 