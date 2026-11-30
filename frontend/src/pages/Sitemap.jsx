import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const sitemapLinks = [
  { to: '/', label: 'Ana Sayfa' },
  { to: '/about', label: 'Hakkımızda' },
  { to: '/contact', label: 'İletişim' },
  { to: '/blog', label: 'Blog & Haberler' },
  { to: '/reviews', label: 'Değerlendirmeler' },
  { to: '/developer', label: 'Geliştiriciler' },
  { to: '/faq', label: 'Sık Sorulan Sorular' },
  { to: '/help', label: 'Yardım Merkezi' },
  { to: '/privacy', label: 'Gizlilik Politikası' },
  { to: '/terms', label: 'Kullanım Şartları' },
  { to: '/cookies', label: 'Çerez Politikası' },
  { to: '/disclaimer', label: 'Sorumluluk Reddi' },
  { to: '/feedback', label: 'Geri Bildirim' },
  { to: '/bug-report', label: 'Hata Bildir' },
];

const Sitemap = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 flex items-center justify-center py-12 px-4">
    <motion.div
      className="bg-white/90 rounded-2xl shadow-2xl p-8 max-w-2xl w-full border border-blue-100"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-3xl font-bold mb-6 gradient-text text-center leading-tight pb-1">Site Haritası</h1>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sitemapLinks.map(link => (
          <motion.li
            key={link.to}
            whileHover={{ x: 8, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Link
              to={link.to}
              className="block px-6 py-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl shadow hover:shadow-lg border border-blue-100 text-lg font-medium text-gray-800 hover:text-blue-700 transition-all duration-200"
            >
              {link.label}
            </Link>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  </div>
);

export default Sitemap; 