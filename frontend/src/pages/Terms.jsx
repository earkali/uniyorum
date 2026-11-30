import React from 'react';
import { motion } from 'framer-motion';

const Terms = () => {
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
            📄 Kullanım Şartları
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
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">📋 Genel Kurallar</h2>
                <p className="text-gray-600 leading-relaxed">
                  ÜniYorum platformunu kullanarak aşağıdaki şartları kabul etmiş sayılırsınız. 
                  Bu şartlar, platformun kullanımı ile ilgili tüm hak ve yükümlülükleri belirler.
                </p>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">✅ Kullanıcı Yükümlülükleri</h2>
                <ul className="text-gray-600 space-y-2">
                  <li>• Doğru ve güncel bilgiler sağlamak</li>
                  <li>• Platform kurallarına uymak</li>
                  <li>• Başkalarının haklarına saygı göstermek</li>
                  <li>• Yasadışı içerik paylaşmamak</li>
                  <li>• Spam ve reklam içerikli mesajlar göndermemek</li>
                </ul>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.0 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">🚫 Yasaklı İçerikler</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-red-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-red-800 mb-2">❌ Yasaklı İçerikler</h3>
                    <ul className="text-gray-600 space-y-1 text-sm">
                      <li>• Nefret söylemi</li>
                      <li>• Şiddet içerikli paylaşımlar</li>
                      <li>• Telif hakkı ihlali</li>
                      <li>• Yanıltıcı bilgiler</li>
                    </ul>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-green-800 mb-2">✅ İzin Verilen İçerikler</h3>
                    <ul className="text-gray-600 space-y-1 text-sm">
                      <li>• Eğitimle ilgili paylaşımlar</li>
                      <li>• Deneyim paylaşımları</li>
                      <li>• Yapıcı eleştiriler</li>
                      <li>• Yardımcı bilgiler</li>
                    </ul>
                  </div>
                </div>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.2 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">⚖️ Sorumluluk Reddi</h2>
                <p className="text-gray-600 leading-relaxed">
                  ÜniYorum, platformda paylaşılan içeriklerden sorumlu değildir. 
                  Kullanıcılar kendi paylaştıkları içeriklerden sorumludur. 
                  Platform, içerikleri denetlemek için elinden geleni yapar ancak 
                  tüm içerikleri kontrol etmek mümkün olmayabilir.
                </p>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.4 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">🔒 Hesap Güvenliği</h2>
                <p className="text-gray-600 leading-relaxed">
                  Hesabınızın güvenliğinden siz sorumlusunuz. Şifrenizi kimseyle paylaşmayın 
                  ve güvenli bir şekilde saklayın. Hesabınızla yapılan tüm işlemlerden 
                  siz sorumlusunuz.
                </p>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.6 }}
              >
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">📞 İletişim</h2>
                <p className="text-gray-600 leading-relaxed">
                  Kullanım şartları hakkında sorularınız için bizimle iletişime geçebilirsiniz: 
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

export default Terms; 