import React from 'react';
import { motion } from 'framer-motion';

const Privacy = () => {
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
            🔒 Gizlilik Politikası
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
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">📋 Genel Bilgiler</h2>
                <p className="text-gray-600 leading-relaxed">
                  ÜniYorum olarak, kullanıcılarımızın gizliliğini korumayı taahhüt ediyoruz. 
                  Bu gizlilik politikası, kişisel verilerinizin nasıl toplandığını, kullanıldığını 
                  ve korunduğunu açıklar.
                </p>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">📊 Toplanan Veriler</h2>
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-blue-800 mb-2">👤 Kişisel Bilgiler</h3>
                    <ul className="text-gray-600 space-y-1">
                      <li>• Ad ve soyad</li>
                      <li>• E-posta adresi</li>
                      <li>• Kullanıcı adı</li>
                      <li>• Profil bilgileri</li>
                    </ul>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-green-800 mb-2">🌐 Teknik Veriler</h3>
                    <ul className="text-gray-600 space-y-1">
                      <li>• IP adresi</li>
                      <li>• Tarayıcı bilgileri</li>
                      <li>• Cihaz bilgileri</li>
                      <li>• Kullanım istatistikleri</li>
                    </ul>
                  </div>
                </div>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.0 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">🎯 Veri Kullanımı</h2>
                <p className="text-gray-600 leading-relaxed mb-4">
                  Topladığımız verileri aşağıdaki amaçlarla kullanırız:
                </p>
                <ul className="text-gray-600 space-y-2">
                  <li>• Hizmet kalitesini artırmak</li>
                  <li>• Kullanıcı deneyimini iyileştirmek</li>
                  <li>• Güvenliği sağlamak</li>
                  <li>• Yasal yükümlülükleri yerine getirmek</li>
                  <li>• İletişim kurmak</li>
                </ul>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.2 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">🔐 Veri Güvenliği</h2>
                <p className="text-gray-600 leading-relaxed">
                  Kişisel verilerinizi korumak için endüstri standardı güvenlik önlemleri kullanıyoruz. 
                  Verileriniz şifrelenmiş olarak saklanır ve yetkisiz erişime karşı korunur.
                </p>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.4 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">🍪 Çerezler</h2>
                <p className="text-gray-600 leading-relaxed">
                  Web sitemizde çerezler kullanılmaktadır. Bu çerezler, kullanıcı deneyimini 
                  iyileştirmek ve site performansını artırmak için kullanılır.
                </p>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.6 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">📞 İletişim</h2>
                <p className="text-gray-600 leading-relaxed">
                  Gizlilik politikamız hakkında sorularınız için bizimle iletişime geçebilirsiniz: 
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

export default Privacy; 