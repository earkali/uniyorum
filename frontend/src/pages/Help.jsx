import React from 'react';
import { motion } from 'framer-motion';

const Help = () => {
  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <motion.h1 
            className="text-4xl font-bold text-gray-900 mb-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            ❓ Yardım Merkezi
          </motion.h1>

          <motion.div 
            className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="space-y-8">
              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">🔍 Sık Sorulan Sorular</h2>
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-blue-800 mb-2">Nasıl üye olabilirim?</h3>
                    <p className="text-gray-600">Ana sayfadaki "Kayıt Ol" butonuna tıklayarak veya Google ile giriş yaparak üye olabilirsiniz.</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-green-800 mb-2">Değerlendirme nasıl yazabilirim?</h3>
                    <p className="text-gray-600">Üniversite sayfasına gidip "Değerlendirme Yaz" butonuna tıklayarak değerlendirme yazabilirsiniz.</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-purple-800 mb-2">Profilimi nasıl düzenleyebilirim?</h3>
                    <p className="text-gray-600">Profil sayfanıza gidip "Düzenle" butonuna tıklayarak profil bilgilerinizi güncelleyebilirsiniz.</p>
                  </div>
                </div>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">📞 İletişim</h2>
                <p className="text-gray-600 leading-relaxed">
                  Sorularınız için bizimle iletişime geçebilirsiniz:
                  <br />
                  <strong>E-posta:</strong> iletisim@uniyorum.org
                </p>
              </motion.section>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Help; 