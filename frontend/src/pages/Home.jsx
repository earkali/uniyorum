import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUniversities, searchDepartments, searchUsers, getUserCount } from '../services/firestore';

const Home = () => {
  const [universities, setUniversities] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [totalUniversities, setTotalUniversities] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const navigate = useNavigate();
  const [userCount, setUserCount] = useState(null);

  const ITEMS_PER_PAGE = 21;

  const fetchUniversities = async (pageNum = 1) => {
    try {
      setLoadingMore(true);
      const allData = await getUniversities();
      
      // Üniversiteleri yorum sayısına göre sırala (en çok yorumdan en aza)
      const sortedUniversities = allData.sort((a, b) => {
        const aReviews = (a.reviewCount || 0) + (a.departmentReviewCount || 0);
        const bReviews = (b.reviewCount || 0) + (b.departmentReviewCount || 0);
        return bReviews - aReviews; // Azalan sıralama
      });
      
      // Toplam üniversite sayısını ayarla (sadece ilk yüklemede)
      if (pageNum === 1) {
        setTotalUniversities(sortedUniversities.length);
      }
      
      setUniversities(sortedUniversities); // Sıralanmış üniversiteleri yükle
      setPage(1);
    } catch (err) {
      console.error('Üniversiteler yüklenirken hata:', err);
      setError('Üniversiteler yüklenirken bir hata oluştu. Lütfen sayfayı yenileyin.');
      // Hata durumunda boş array set et
      setUniversities([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchUniversities(1);
    // Gerçek zamanlı kullanıcı sayısını çek
    getUserCount().then(setUserCount).catch(err => {
      console.error('Kullanıcı sayısı alınamadı:', err);
      setUserCount(0);
    });
  }, []);

  // Arama fonksiyonu
  const handleSearch = useCallback(async (query) => {
    if (query.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      setHasSearched(false);
      return;
    }

    setIsSearching(true);
    setSearchResults([]); // Önceki sonuçları temizle
    setHasSearched(false);
    
    try {
      let results = [];
      
      if (query.trim().startsWith('@')) {
        // Kullanıcı arama
        const userResults = await searchUsers(query.trim().slice(1));
        results = userResults.map(u => ({
          ...u,
          matchType: 'kullanıcı'
        }));
      } else {
        // Üniversite ve bölüm arama
        results = await searchDepartments(query);
      }
      
      setSearchResults(results);
      setIsSearching(false);
      setHasSearched(true);
    } catch (error) {
      console.error('Arama hatası:', error);
      setSearchResults([]);
      setIsSearching(false);
      setHasSearched(true);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        handleSearch(searchQuery);
      } else {
        setSearchResults([]);
        setIsSearching(false);
        setHasSearched(false);
      }
    }, 300);
    return () => {
      clearTimeout(timeoutId);
      // Timeout temizlendiğinde arama durumunu sıfırla
      if (searchQuery.trim().length < 2) {
        setSearchResults([]);
        setIsSearching(false);
        setHasSearched(false);
      }
    };
  }, [searchQuery, handleSearch]);

  const handleResultClick = (result) => {
    if (result.matchType === 'kullanıcı') {
      navigate(`/user/${result.nickname || result.username}`);
    } else if (result.matchType === 'bölüm' || result.matchType === 'onlisans') {
      navigate(`/departments/${result.id}`);
    } else if (result.matchType === 'üniversite') {
      navigate(`/uni/${result.slug || result.id}`);
    } else {
      navigate(`/university/${result.id}`);
    }
    setSearchQuery('');
    setSearchResults([]);
    setIsSearching(false);
  };

  if (loading && page === 1) {
    return (
      <div className="flex-1 bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4 animate-spin"></div>
          <p className="text-gray-600 text-lg font-medium">
            Üniversiteler yükleniyor<span className="loading-dots"></span>
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <p className="text-gray-700 text-lg mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl hover-scale"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  if (!universities || universities.length === 0) {
    return (
      <div className="flex-1 bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 flex items-center justify-center">
        <div className="container mx-auto px-4 py-12 max-w-2xl text-center">
          <div className="bg-white/90 rounded-2xl p-8 shadow-lg border border-white/40">
            <h1 className="text-2xl font-bold text-gray-900 mb-3">
              Üniversite Listesi Bulunamadı
            </h1>
            <p className="text-gray-600">
              Henüz listelenecek üniversite kaydı yok veya Firebase bağlantısı yapılandırılmamış.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100">
      <div className="container mx-auto px-2 sm:px-3 py-4 sm:py-6 max-w-6xl" style={{ minHeight: '600px' }}>
        {/* Hero Section */}
        <div className="text-center mb-4 sm:mb-6 md:mb-8 lg:mb-12 animate-fade-in-up px-2 sm:px-4 hero-section">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-2 sm:mb-3 md:mb-4 text-gray-900 leading-tight pb-2">
            Türkiye'nin En Kapsamlı
            <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Üniversite Platformu
            </span>
          </h1>
          <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl text-gray-700 max-w-4xl mx-auto leading-relaxed px-2 sm:px-4 mb-3 sm:mb-4 font-medium">
            Gerçek öğrenci deneyimleri ve kapsamlı değerlendirmelerle Türkiye'nin en güvenilir üniversite karşılaştırma platformu. 
            <span className="font-semibold text-blue-600"> 200+ üniversite</span> ve <span className="font-semibold text-purple-600">1000+ bölüm</span> hakkında detaylı bilgi.
          </p>
          
          {/* Arama Kutusu */}
          <div className="max-w-2xl mx-auto mt-3 sm:mt-4 md:mt-6 mb-3 sm:mb-4 md:mb-6 px-2 sm:px-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Üniversite, bölüm veya @kullanıcı ara..."
                className="w-full px-2 sm:px-3 md:px-4 py-2 sm:py-3 md:py-4 pl-8 sm:pl-10 md:pl-12 pr-8 sm:pr-10 md:pr-12 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 text-xs sm:text-sm md:text-base lg:text-lg shadow-lg hover:shadow-xl transition-all duration-300"
              />
              <div className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2">
                {isSearching ? (
                  <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 border-b-2 border-blue-500"></div>
                ) : (
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                )}
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                    setIsSearching(false);
                    setHasSearched(false);
                  }}
                  className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
          
          {/* Stats Section */}
          <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4 md:gap-6 lg:gap-8 mt-4 sm:mt-6 md:mt-8 px-2 sm:px-4">
            <div className="text-center bg-white/80 backdrop-blur-sm rounded-lg p-2 sm:p-3 md:p-4 shadow-lg border border-white/20">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-blue-600">{totalUniversities}+</div>
              <div className="text-xs sm:text-sm md:text-base text-gray-700 font-medium">Üniversite</div>
            </div>
            <div className="text-center bg-white/80 backdrop-blur-sm rounded-lg p-2 sm:p-3 md:p-4 shadow-lg border border-white/20">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-purple-600">1000+</div>
              <div className="text-xs sm:text-sm md:text-base text-gray-700 font-medium">Bölüm</div>
            </div>
            <div className="text-center bg-white/80 backdrop-blur-sm rounded-lg p-2 sm:p-3 md:p-4 shadow-lg border border-white/20">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-indigo-600">
                {userCount !== null ? userCount.toLocaleString('tr-TR') : '...'}
              </div>
              <div className="text-xs sm:text-sm md:text-base text-gray-700 font-medium">Kullanıcı</div>
            </div>
          </div>
        </div>

        {/* Universities Grid / Search Results */}
        <div className="mb-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 text-center mb-4 sm:mb-6">
            {searchQuery.trim().length >= 2 ? 'Arama Sonuçları' : 'Popüler Üniversiteler'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-1 sm:gap-2 md:gap-3 lg:gap-4 px-1 sm:px-0">
          {searchQuery.trim().length >= 2 ? (
            // Arama yapılıyor veya sonuçlar gösteriliyor
            isSearching ? (
              // Yükleniyor durumu
              <div className="col-span-full text-center py-16 animate-fade-in">
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4 animate-spin"></div>
                <p className="text-gray-600 text-lg font-medium">
                  "{searchQuery}" için aranıyor<span className="loading-dots"></span>
                </p>
              </div>
            ) : (
              searchResults.map((result, index) => {
                if (result.matchType === 'üniversite') {
                  const foundUni = universities.find(u => u.id == result.id); // == ile tip farkını da kapat
                  if (!foundUni) {
                    return null;
                  }
                  const groupIndex = 0;
                  const itemIndex = index;
                  const animationDelay = 0;
                  return (
                    <div 
                      key={foundUni.id} 
                      className={`h-full flex flex-col animate-fade-in-up`}
                      style={{
                        animationDelay: `${animationDelay}s`,
                        animationFillMode: 'both'
                      }}
                    >
                      <Link 
                        to={`/university/${foundUni.slug}`}
                        className="block group h-full"
                      >
                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden card-hover border border-green-200 h-full flex flex-col">
                                                  <div className="flex-1 flex flex-col justify-center items-center p-2 sm:p-3 md:p-4">
                          <div className="flex items-center justify-center mb-1 sm:mb-2">
                            {foundUni.logo ? (
                              <img
                            src={foundUni.logo.startsWith('http') ? foundUni.logo : 
                                 foundUni.logo.startsWith('/') ? foundUni.logo : 
                                 `/universite_logolari/${foundUni.logo}`}
                                alt=""
                                className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 object-contain mx-auto"
                                loading="lazy"
                                width="64"
                                height="64"
                            onError={(e) => { 
                              e.target.style.display = 'none'; 
                            }}
                              />
                            ) : (
                              <div className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 bg-gray-200 rounded-full flex items-center justify-center">
                                <span className="text-gray-500 text-xs sm:text-sm md:text-base font-bold">
                                  {foundUni.name.charAt(0)}
                                </span>
                              </div>
                            )}
                          </div>
                          <h2 className="text-xs sm:text-sm md:text-base font-medium text-gray-800 text-center group-hover:text-blue-600 transition-colors duration-200 leading-tight min-h-[2rem] sm:min-h-[2.5rem] flex items-center justify-center">
                            {foundUni.name}
                          </h2>
                          </div>
                          {/* Üniversite etiketi - alt kısımda */}
                          <div className="bg-green-500 text-white text-xs px-2 py-1 text-center font-medium">
                            ÜNİVERSİTE
                          </div>
                        </div>
                      </Link>
                    </div>
                  );
                } else if (result.matchType === 'bölüm') {
                  // Bölüm kartı: tıklanabilir, üniversite logosu, bölüm adı ve üniversite adı
                  // Bölümün üniversitesinin logosunu bul - bölüm sayfasındaki gibi
                  let universityLogo = null;
                  
                  // Bölüm sayfasındaki gibi üniversite logosunu bul
                  if (result.universityId) {
                    // Eğer universityId varsa, universities dizisinden bul
                    const foundUniversity = universities.find(u => u.id === result.universityId);
                    if (foundUniversity && foundUniversity.logo) {
                      universityLogo = foundUniversity.logo;
                    }
                  }
                  
                  // Eğer hala logo bulunamadıysa, üniversite adına göre bul
                  if (!universityLogo && result.university) {
                    const foundUniversity = universities.find(u => u.name === result.university);
                    if (foundUniversity && foundUniversity.logo) {
                      universityLogo = foundUniversity.logo;
                    }
                  }
                  
                  return (
                    <div 
                      key={`${result.id}-${index}`} 
                      className="h-full flex flex-col animate-fade-in-up"
                      style={{
                        animationDelay: `${index * 0.05}s`,
                        animationFillMode: 'both'
                      }}
                    >
                      <div 
                        onClick={() => handleResultClick(result)}
                        className="block group h-full cursor-pointer"
                      >
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden card-hover border border-blue-200 h-full flex flex-col">
                          <div className="flex-1 flex flex-col items-center justify-center p-2 sm:p-3 md:p-4">
                            <div className="flex items-center justify-center mb-1 sm:mb-2">
                              {universityLogo ? (
                                <img
                                  src={universityLogo.startsWith('http') ? universityLogo : 
                                       universityLogo.startsWith('/') ? universityLogo : 
                                       `/universite_logolari/${universityLogo}`}
                                  alt={result.university || 'Üniversite'}
                                  className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 object-contain mx-auto"
                                  loading="lazy"
                                  onError={(e) => { 
                                    e.target.style.display = 'none'; 
                                  }}
                                />
                              ) : (
                                <div className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 bg-gray-200 rounded-full flex items-center justify-center">
                                  <span className="text-gray-500 text-xs sm:text-sm md:text-base font-bold">
                                    {result.university ? result.university.charAt(0) : '?'}
                                  </span>
                                </div>
                              )}
                            </div>
                            <h2 className="text-xs sm:text-sm md:text-base font-bold text-gray-800 text-center mb-1 group-hover:text-blue-600 transition-colors duration-200 leading-tight min-h-[2rem] sm:min-h-[2.5rem] flex items-center justify-center uppercase">
                              {result.name}
                            </h2>
                            <div className="text-xs text-gray-600 text-center mb-1 font-medium">
                              {result.university}
                            </div>
                          </div>
                          {/* Bölüm etiketi - alt kısımda */}
                          <div className="bg-blue-500 text-white text-xs px-2 py-1 text-center font-medium">
                            BÖLÜM
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                } else if (result.matchType === 'onlisans') {
                  // Önlisans programı kartı
                  let universityLogo = null;
                  
                  // Önlisans programının üniversitesinin logosunu bul
                  if (result.universityId) {
                    const foundUniversity = universities.find(u => u.id === result.universityId);
                    if (foundUniversity && foundUniversity.logo) {
                      universityLogo = foundUniversity.logo;
                    }
                  }
                  
                  // Eğer hala logo bulunamadıysa, üniversite adına göre bul
                  if (!universityLogo && result.university) {
                    const foundUniversity = universities.find(u => u.name === result.university);
                    if (foundUniversity && foundUniversity.logo) {
                      universityLogo = foundUniversity.logo;
                    }
                  }
                  
                  return (
                    <div 
                      key={`${result.id}-${index}`} 
                      className="h-full flex flex-col animate-fade-in-up"
                      style={{
                        animationDelay: `${index * 0.05}s`,
                        animationFillMode: 'both'
                      }}
                    >
                      <div 
                        onClick={() => handleResultClick(result)}
                        className="block group h-full cursor-pointer"
                      >
                        <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden card-hover border border-orange-200 h-full flex flex-col">
                          <div className="flex-1 flex flex-col items-center justify-center p-2 sm:p-3 md:p-4">
                            <div className="flex items-center justify-center mb-1 sm:mb-2">
                              {universityLogo ? (
                                <img
                                  src={universityLogo.startsWith('http') ? universityLogo : 
                                       universityLogo.startsWith('/') ? universityLogo : 
                                       `/universite_logolari/${universityLogo}`}
                                  alt=""
                                  className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 object-contain mx-auto"
                                  loading="lazy"
                                  onError={(e) => { 
                                    e.target.style.display = 'none'; 
                                  }}
                                />
                              ) : (
                                <div className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 bg-gray-200 rounded-full flex items-center justify-center">
                                  <span className="text-gray-500 text-xs sm:text-sm md:text-base font-bold">
                                    {result.university ? result.university.charAt(0) : '?'}
                                  </span>
                                </div>
                              )}
                            </div>
                            <h2 className="text-xs sm:text-sm md:text-base font-bold text-gray-800 text-center mb-1 group-hover:text-blue-600 transition-colors duration-200 leading-tight min-h-[2rem] sm:min-h-[2.5rem] flex items-center justify-center uppercase">
                              {result.name}
                            </h2>
                            <div className="text-xs text-gray-600 text-center mb-1 font-medium">
                              {result.university}
                            </div>
                          </div>
                          {/* Önlisans etiketi - alt kısımda */}
                          <div className="bg-orange-500 text-white text-xs px-2 py-1 text-center font-medium">
                            ÖNLİSANS
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                } else if (result.matchType === 'kullanıcı') {
                  // Kullanıcı kartı (değiştirmiyoruz)
                  return (
                    <div 
                      key={`${result.id}-${index}`} 
                      className="h-full flex flex-col animate-fade-in-up"
                      style={{
                        animationDelay: `${index * 0.05}s`,
                        animationFillMode: 'both'
                      }}
                    >
                      <div 
                        onClick={() => handleResultClick(result)}
                        className="block group h-full cursor-pointer"
                      >
                        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden card-hover border border-gray-100 h-full flex flex-col items-center justify-center p-2 sm:p-3 md:p-4">
                          <div className="flex items-center justify-center mb-1 sm:mb-2">
                            <div className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs sm:text-sm md:text-base font-bold">@</span>
                            </div>
                          </div>
                          <h2 className="text-xs sm:text-sm md:text-base font-medium text-gray-800 text-center group-hover:text-blue-600 transition-colors duration-200 leading-tight min-h-[2rem] sm:min-h-[2.5rem] flex items-center justify-center">
                            @{result.nickname || result.username}
                          </h2>
                          {result.about && (
                            <p className="text-xs text-gray-600 text-center mt-1 line-clamp-2 font-medium">
                              {result.about}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              })
            )
          ) : (
            // Normal üniversiteler
            universities.slice(0, page * ITEMS_PER_PAGE).map((university, index) => {
              const groupIndex = Math.floor(index / ITEMS_PER_PAGE);
              const itemIndex = index % ITEMS_PER_PAGE;
              const animationDelay = groupIndex > 0 ? (itemIndex * 0.05) + (groupIndex * 0.2) : 0;
              
              return (
                <div 
                  key={university.id} 
                  className={`h-full flex flex-col ${groupIndex > 0 ? 'animate-stagger-fade-in' : 'animate-fade-in-up'}`}
                  style={{
                    animationDelay: `${animationDelay}s`,
                    animationFillMode: 'both'
                  }}
                >
                  <Link 
                    to={`/university/${university.slug}`}
                    className="block group h-full"
                  >
                                          <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden card-hover border border-gray-100 h-full flex flex-col">
                        <div className="flex-1 flex flex-col justify-center items-center p-2 sm:p-3 md:p-4">
                        <div className="flex items-center justify-center mb-1 sm:mb-2">
                          {university.logo ? (
                            <img
                              src={university.logo.startsWith('http') ? university.logo : 
                                   university.logo.startsWith('/') ? university.logo : 
                                   `/universite_logolari/${university.logo}`}
                              alt=""
                              className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 object-contain mx-auto"
                              loading="lazy"
                              width="32"
                              height="32"
                              style={{ aspectRatio: '1/1' }}
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          ) : (
                            <div className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 bg-gray-200 rounded-full flex items-center justify-center">
                              <span className="text-gray-500 text-xs sm:text-sm md:text-base font-bold">
                                {university.name.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>
                        <h2 className="text-xs sm:text-sm md:text-base font-medium text-gray-800 text-center group-hover:text-blue-600 transition-colors duration-200 leading-tight min-h-[2rem] sm:min-h-[2.5rem] flex items-center justify-center">
                          {university.name}
                        </h2>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })
          )}
        </div>
        </div>

        {/* Load More Button - Sadece arama yapılmadığında ve normal üniversiteler gösterilirken */}
        {!isSearching && searchQuery.trim().length < 2 && universities.length > page * ITEMS_PER_PAGE && (
          <div className="text-center py-8 animate-fade-in">
            <button
              onClick={() => {
                setPage(page + 1);
                setLoadingMore(true);
                setTimeout(() => setLoadingMore(false), 500);
              }}
              disabled={loadingMore}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl hover-scale disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingMore ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Yükleniyor...
                </div>
              ) : (
                'Daha Fazla Üniversite Göster'
              )}
            </button>
          </div>
        )}

        {/* Arama sonucu yoksa mesaj göster - sadece arama tamamlandığında ve gerçekten sonuç yoksa */}
        {!isSearching && hasSearched && searchQuery.trim().length >= 2 && searchResults.length === 0 && (
          <div className="text-center py-8 animate-fade-in">
            <div className="text-gray-500 text-lg">
              "{searchQuery}" için sonuç bulunamadı
            </div>
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchResults([]);
                setIsSearching(false);
                setHasSearched(false);
              }}
              className="mt-4 px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Aramayı Temizle
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home; 