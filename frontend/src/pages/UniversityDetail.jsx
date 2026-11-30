import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReviewForm from '../components/ReviewForm';
import ReviewList from '../components/ReviewList';
import { getUniversityById, getUniversityBySlug, getUniversityReviews, getUniversityDepartments, getUniversityAssociatePrograms } from '../services/firestore';
import { motion } from 'framer-motion';
import LoadingSpinner from '../components/LoadingSpinner';

const UniversityDetail = () => {
  const { id, slug } = useParams();
  const navigate = useNavigate();
  const [university, setUniversity] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [associatePrograms, setAssociatePrograms] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [programType, setProgramType] = useState('lisans'); // 'lisans' veya 'onlisans'
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        
        let uniData;
        if (slug) {
          try {
            // Önce slug ile dene
            uniData = await getUniversityBySlug(slug);
          } catch (error) {
            // Slug ile bulunamazsa, ID olarak dene
            try {
              uniData = await getUniversityById(slug);
            } catch (idError) {
              throw new Error('Üniversite bulunamadı');
            }
          }
        } else if (id) {
          uniData = await getUniversityById(id);
        } else {
          throw new Error('Geçersiz üniversite parametresi');
        }
        
        // Paralel olarak tüm verileri çek
        const [revData, deptData, assocData] = await Promise.all([
          getUniversityReviews(uniData.id).catch(() => []),
          getUniversityDepartments(uniData.id).catch(() => []),
          getUniversityAssociatePrograms(uniData.id).catch(() => [])
        ]);
        
        setUniversity(uniData);
        setReviews(revData);
        setDepartments(deptData);
        setAssociatePrograms(assocData);
      } catch (error) {
        setUniversity(null);
        setReviews([]);
        setDepartments([]);
        setAssociatePrograms([]);
        setErrorMsg(error.message || 'Üniversite bilgileri yüklenirken bir hata oluştu');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, slug]);

  // Mevcut programları al (lisans veya önlisans)
  const currentPrograms = programType === 'lisans' ? departments : associatePrograms;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Üniversite bilgileri yükleniyor..." color="purple" />
      </div>
    );
  }

  if (!university) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div 
            className="text-red-600 text-6xl mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >

          </motion.div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Üniversite Bulunamadı</h2>
          <p className="text-gray-600 mb-4">Slug: {slug} | ID: {id}</p>
          {errorMsg && <pre className="text-red-500 text-sm mb-4">{errorMsg}</pre>}
          <motion.button 
            onClick={() => window.history.back()} 
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Geri Dön
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* University Header */}
        <motion.div 
          className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-4 sm:p-6 md:p-8 mb-6 sm:mb-8 border border-white/20"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div 
            className="flex flex-col md:flex-row items-center gap-4 sm:gap-6 mb-4 sm:mb-6"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <div className="flex items-center justify-center h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 bg-white rounded-none border-0 shadow-none">
              {university.logo ? (
                <motion.img
                  src={
                    university.logo.startsWith('http')
                      ? university.logo
                      : university.logo.startsWith('/')
                        ? university.logo
                        : `/universite_logolari/${university.logo}`
                  }
                  alt={university.name + ' logo'}
                  className="max-h-full max-w-full object-contain"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ scale: 1.05 }}
                  onError={(e) => {
                    e.target.style.opacity = '0';
                    e.target.nextSibling.style.opacity = '1';
                  }}
                />
              ) : null}
              <div 
                className="text-lg sm:text-xl md:text-2xl font-bold text-gray-400"
                style={{ 
                  opacity: university.logo ? '0' : '1',
                  transition: 'opacity 0.3s ease'
                }}
              >
                {university.name.charAt(0)}
              </div>
            </div>
            <div className="text-center md:text-left">
              <motion.h1 
                className="text-base sm:text-lg md:text-xl font-bold mb-1 gradient-text"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15 }}
              >
                {university.name}
              </motion.h1>
              <motion.p 
                className="text-xs sm:text-sm text-gray-600 mb-1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                {university.location}
              </motion.p>
              {university.website && (
                <motion.a 
                  href={university.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 font-normal text-xs inline-flex items-center gap-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  whileHover={{ scale: 1.05 }}
                >
                  {university.website}
                </motion.a>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* Tabs */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 border border-white/20 shadow-lg">
          <div className="border-b border-gray-200 mb-4 flex gap-4">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-2 px-4 border-b-2 font-medium text-sm sm:text-base transition-colors duration-200 ${activeTab === 'overview' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              Genel Bakış
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`py-2 px-4 border-b-2 font-medium text-sm sm:text-base transition-colors duration-200 ${activeTab === 'reviews' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              Yorumlar ({reviews.length})
            </button>
            <button
              onClick={() => setActiveTab('detail')}
              className={`py-2 px-4 border-b-2 font-medium text-sm sm:text-base transition-colors duration-200 ${activeTab === 'detail' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              Detay
            </button>
          </div>
          <div className="pt-2">
            {activeTab === 'overview' && (
              <>
                {/* Program Type Selector */}
                <div className="flex justify-center gap-2 mb-4">
                  <button
                    onClick={() => setProgramType('lisans')}
                    className={`px-4 py-2 rounded-lg font-semibold border transition-all duration-200 text-xs sm:text-sm md:text-base ${programType === 'lisans' ? 'bg-blue-600 text-white border-blue-700 shadow' : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50'}`}
                  >
                    Lisans
                  </button>
                  {associatePrograms.length > 0 && (
                    <button
                      onClick={() => setProgramType('onlisans')}
                      className={`px-4 py-2 rounded-lg font-semibold border transition-all duration-200 text-xs sm:text-sm md:text-base ${programType === 'onlisans' ? 'bg-green-600 text-white border-green-700 shadow' : 'bg-white text-green-700 border-green-200 hover:bg-green-50'}`}
                    >
                      Önlisans
                    </button>
                  )}
                </div>
                <motion.h2 
                  className="text-sm sm:text-base md:text-lg font-bold text-gray-900 mb-3 sm:mb-4 text-center"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  {programType === 'lisans' ? 'Lisans Bölümleri' : 'Önlisans Programları'} ({currentPrograms.length})
                </motion.h2>
                <motion.div 
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.7 }}
                >
                  {currentPrograms.map((program, index) => (
                    <motion.div
                      key={program.id}
                      className={`p-2 sm:p-3 rounded-lg border cursor-pointer hover:shadow-md transition-all duration-300 group text-xs sm:text-sm ${
                        programType === 'lisans'
                          ? 'bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-100'
                          : 'bg-gradient-to-r from-green-50 to-teal-50 border-green-100'
                      }`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.9 + index * 0.1 }}
                      whileHover={{ 
                        scale: 1.03, 
                        y: -2,
                        transition: { duration: 0.2 }
                      }}
                      onClick={() => navigate(`/departments/${program.id}`)}
                    >
                      <div className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors duration-200 leading-tight">
                        {program.name}
                      </div>
                      {/* Önlisans programlarında yüksekokul bilgisini göster */}
                      {programType === 'onlisans' && (program.faculty || program.yuksekokul || program.fakulte) && (
                        <div className="text-xs text-gray-600 mt-1 italic leading-tight">
                          ({program.faculty || program.yuksekokul || program.fakulte})
                        </div>
                      )}
                      {program.duration && (
                        <div className="text-xs text-gray-500 mt-1">
                          Süre: {program.duration}
                        </div>
                      )}
                      {program.quota && (
                        <div className="text-xs text-gray-500">
                          Kontenjan: {program.quota}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </motion.div>
              </>
            )}
            {activeTab === 'reviews' && (
              <>
                {/* Reviews Section */}
                {reviews.length > 0 && (
                  <motion.div 
                    className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20"
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                  >
                    <motion.h2 
                      className="text-xl font-bold text-gray-900 mb-6 text-center"
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.6 }}
                    >
                      Üniversite Yorumları ({reviews.length})
                    </motion.h2>
                    <ReviewList reviews={reviews} />
                  </motion.div>
                )}
                {/* Review Form */}
                <motion.div 
                  className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20 mt-8"
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <ReviewForm 
                    universityId={university.id} 
                    universityName={university.name}
                    type="university"
                  />
                </motion.div>
              </>
            )}
            {activeTab === 'detail' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mt-4 sm:mt-6">
                  <div className="text-center">
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-blue-600">{departments.length}</div>
                    <div className="text-xs sm:text-sm text-gray-600">Lisans Bölümü</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-green-600">{associatePrograms.length}</div>
                    <div className="text-xs sm:text-sm text-gray-600">Önlisans Programı</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-purple-600">{reviews.length}</div>
                    <div className="text-xs sm:text-sm text-gray-600">Yorum</div>
                  </div>
                  {/* Ek istatistikler eklenebilir */}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UniversityDetail; 