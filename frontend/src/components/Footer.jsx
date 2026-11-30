import React, { memo } from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 text-white py-6 sm:py-8 md:py-10 lg:py-16 border-t border-white/20" style={{ minHeight: '200px' }}>
      <div className="container mx-auto px-3 sm:px-4 md:px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 md:gap-10 mb-6 sm:mb-8 md:mb-10 items-start">
          {/* Platform Bilgileri */}
          <div className="space-y-3 sm:space-y-4 md:space-y-5 text-left md:col-start-1 md:col-end-2 flex flex-col justify-start items-start">
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-5 md:mb-6">
              <picture>
                <source 
                  srcSet={`/site_logo.jpg?w=32&format=webp&quality=60 32w, /site_logo.jpg?w=64&format=webp&quality=60 64w, /site_logo.jpg?w=128&format=webp&quality=60 128w`}
                  type="image/webp"
                />
                <img 
                  src={`/site_logo.jpg?w=64&quality=60`}
                  alt="ÜniYorum Logo" 
                  className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 rounded-full shadow-lg"
                  width="56"
                  height="56"
                  style={{ aspectRatio: '1/1' }}
                />
              </picture>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white">ÜniYorum</h3>
            </div>
            <p className="text-gray-200 text-sm sm:text-base leading-relaxed">
              Türkiye'nin en kapsamlı üniversite karşılaştırma platformu. 
              Gerçek öğrenci deneyimleri ve güvenilir değerlendirmeler.
            </p>
            <div className="flex space-x-3 sm:space-x-4 md:space-x-5">
              <a href="https://www.linkedin.com/company/uniyorumorg/" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors duration-200" title="LinkedIn">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.76 0-5 2.24-5 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5v-14c0-2.76-2.24-5-5-5zm-11 19h-3v-9h3v9zm-1.5-10.28c-.97 0-1.75-.79-1.75-1.75s.78-1.75 1.75-1.75 1.75.78 1.75 1.75-.78 1.75-1.75 1.75zm13.5 10.28h-3v-4.5c0-1.08-.02-2.47-1.5-2.47-1.5 0-1.73 1.17-1.73 2.39v4.58h-3v-9h2.89v1.23h.04c.4-.75 1.38-1.54 2.84-1.54 3.04 0 3.6 2 3.6 4.59v4.72z"/>
                </svg>
              </a>
              <a href="https://www.instagram.com/uniyorumorg" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors duration-200" title="Instagram">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Hızlı Linkler */}
          <div className="space-y-3 sm:space-y-4 md:space-y-5 text-left flex flex-col justify-center items-start ml-4 md:ml-8">
            <h4 className="text-lg sm:text-xl font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-2 sm:space-y-3">
              <li>
                <Link to="/" className="text-gray-200 hover:text-white transition-colors duration-200 text-sm sm:text-base font-medium">
                  🏠 Ana Sayfa
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-200 hover:text-white transition-colors duration-200 text-sm sm:text-base font-medium">
                  ℹ️ Hakkımızda
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-gray-200 hover:text-white transition-colors duration-200 text-sm sm:text-base font-medium">
                  📝 Blog
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-200 hover:text-white transition-colors duration-200 text-sm sm:text-base font-medium">
                  📧 İletişim
                </Link>
              </li>
            </ul>
          </div>

          {/* Destek */}
          <div className="space-y-3 sm:space-y-4 md:space-y-5 text-left flex flex-col items-start ml-4 md:ml-8">
            <h4 className="text-lg sm:text-xl font-semibold text-white mb-4">Destek</h4>
            <ul className="space-y-2 sm:space-y-3">
              <li>
                <Link to="/help" className="text-gray-200 hover:text-white transition-colors duration-200 text-sm sm:text-base font-medium">
                  ❓ Yardım Merkezi
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-gray-200 hover:text-white transition-colors duration-200 text-sm sm:text-base font-medium">
                  📋 Kullanım Şartları
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-gray-200 hover:text-white transition-colors duration-200 text-sm sm:text-base font-medium">
                  🔒 Gizlilik Politikası
                </Link>
              </li>
              <li>
                <a href="mailto:iletisim@uniyorum.org" className="text-gray-200 hover:text-white transition-colors duration-200 text-sm sm:text-base font-medium">
                  📧 iletisim@uniyorum.org
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Alt Bilgi */}
        <div className="border-t border-white/20 pt-6 sm:pt-8 md:pt-10">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-6">
            <p className="text-gray-200 text-sm sm:text-base text-center sm:text-left font-medium">
              © 2025 ÜniYorum. Tüm hakları saklıdır. Türkiye'nin en güvenilir üniversite platformu.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer); 