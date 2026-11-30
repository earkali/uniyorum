import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiMenu, HiX } from 'react-icons/hi';

const Header = () => {
  const { currentUser, userProfile, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <header className="bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 text-white py-2 sm:py-3 md:py-4 shadow-xl border-b border-white/20">
      <div className="container mx-auto px-2 sm:px-3 md:px-4 max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-3 md:gap-4">
          {/* Logo ve Hamburger Menü */}
          <div className="flex items-center justify-between w-full sm:w-auto gap-2 sm:gap-3 animate-fade-in">
            <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
              <picture>
                <source 
                  srcSet={`/site_logo.jpg?w=32&format=webp&quality=60 32w, /site_logo.jpg?w=64&format=webp&quality=60 64w, /site_logo.jpg?w=128&format=webp&quality=60 128w`}
                  type="image/webp"
                />
                <img 
                  src={`/site_logo.jpg?w=64&quality=60`}
                  alt="ÜniYorum - Türkiye'nin En Kapsamlı Üniversite Platformu" 
                  className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 lg:h-14 lg:w-14 object-contain rounded-full shadow-lg hover:scale-105 transition-transform duration-200"
                  width="56"
                  height="56"
                  loading="eager"
                  style={{ aspectRatio: '1/1' }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    // Fallback için text göster
                    const fallback = document.createElement('div');
                    fallback.className = 'h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 lg:h-14 lg:w-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm md:text-base lg:text-lg';
                    fallback.textContent = 'ÜY';
                    e.target.parentNode.insertBefore(fallback, e.target.nextSibling);
                  }}
                />
              </picture>
              <Link to="/" className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl font-bold ml-1 sm:ml-2 md:ml-3 text-white hover:text-blue-300 transition-colors duration-200">
                ÜniYorum
              </Link>
            </div>
            <button className="sm:hidden p-1 sm:p-2 hover:bg-white/10 rounded-lg transition-colors duration-200" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menüyü Aç/Kapat">
              {menuOpen ? <HiX size={20} className="sm:w-6 sm:h-6" /> : <HiMenu size={20} className="sm:w-6 sm:h-6" />}
            </button>
          </div>

          {/* Merhaba Butonu - Ortada */}
          {!loading && currentUser && userProfile && (
            <div className="flex items-center justify-center animate-fade-in order-2 sm:order-none">
              <Link 
                to={`/user/${userProfile?.nickname || userProfile?.displayName || currentUser.displayName || currentUser.email.split('@')[0]}`}
                className="text-white text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-semibold hover:text-gray-200 hover:bg-white/10 px-2 sm:px-3 md:px-4 lg:px-5 py-1 sm:py-2 rounded-xl transition-all duration-200 cursor-pointer border border-transparent hover:border-white/30 backdrop-blur-sm hover:scale-105 text-center"
              >
                <span className="mr-1 sm:mr-2 md:mr-3">👋</span>
                <span className="hidden sm:inline">Merhaba, </span>
                @{userProfile?.nickname || userProfile?.displayName || currentUser.displayName || currentUser.email.split('@')[0]}
              </Link>
            </div>
          )}

          {/* Menü */}
          <div className="flex items-center justify-center sm:justify-end gap-1 sm:gap-2 order-3 sm:order-none">
            <div className={`w-full sm:w-auto ${menuOpen ? 'block' : 'hidden'} sm:block animate-fade-in-up bg-gray-800/50 sm:bg-transparent rounded-xl sm:rounded-none p-2 sm:p-3 md:p-4 mt-2 sm:mt-3 backdrop-blur-sm`}> 
              <nav className="w-full sm:w-auto">
                <ul className="flex flex-col sm:flex-row gap-1 sm:gap-2 md:gap-3 lg:gap-4 items-center">
                  <li>
                    <Link to="/" className="hover:text-blue-300 transition-colors duration-200 font-medium text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl hover:scale-105 w-full sm:w-auto text-center py-1 sm:py-2">
                      🏠 Ana Sayfa
                    </Link>
                  </li>
                  {!loading && (
                    <>
                      {currentUser ? (
                        <>
                          {userProfile && userProfile.role === 'admin' && (
                            <li>
                              <Link to="/admin" className="text-red-400 hover:text-red-300 transition-colors duration-200 font-medium text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl hover:scale-105 w-full sm:w-auto text-center py-1 sm:py-2">
                                ⚙️ Admin Paneli
                              </Link>
                            </li>
                          )}
                          <li>
                            <button 
                              onClick={handleLogout} 
                              className="hover:text-gray-300 transition-colors duration-200 font-medium text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl hover:scale-105 w-full sm:w-auto text-center py-1 sm:py-2"
                            >
                              🚪 Çıkış Yap
                            </button>
                          </li>
                        </>
                      ) : (
                        <>
                          <li>
                            <Link to="/login" className="hover:text-blue-300 transition-colors duration-200 font-medium text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl hover:scale-105 w-full sm:w-auto text-center py-1 sm:py-2">
                              🔑 Giriş Yap
                            </Link>
                          </li>
                          <li>
                            <Link 
                              to="/register" 
                              className="bg-gradient-to-r from-blue-600 to-purple-600 px-3 sm:px-4 md:px-5 lg:px-6 py-1 sm:py-2 md:py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl hover:scale-105 w-full sm:w-auto text-center"
                            >
                              ✨ Kayıt Ol
                            </Link>
                          </li>
                        </>
                      )}
                    </>
                  )}
                </ul>
              </nav>
            </div>
          </div>
        </div>

      </div>
    </header>
  );
};

export default Header; 