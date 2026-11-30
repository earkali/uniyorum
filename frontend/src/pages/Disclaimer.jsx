import React from 'react';
import { motion } from 'framer-motion';

const Disclaimer = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div 
            className="text-center mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.div 
              className="w-20 h-20 bg-gradient-to-r from-orange-600 to-amber-600 rounded-full mx-auto mb-4 flex items-center justify-center"
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-white text-2xl">⚠️</span>
            </motion.div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Yasal Uyarı
            </h1>
            <p className="text-lg text-gray-600">
              Bu platformun kullanımı ile ilgili önemli bilgiler
            </p>
          </motion.div>

          <motion.div 
            className="prose prose-lg max-w-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="space-y-6">
              <motion.section 
                className="bg-orange-50 p-6 rounded-xl border border-orange-200"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <h2 className="text-2xl font-bold text-orange-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📋</span>
                  Genel Uyarı
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Uniyorum platformu, üniversite ve bölüm deneyimlerini paylaşmak amacıyla oluşturulmuş bir sosyal platformdur. 
                  Bu platformda paylaşılan tüm içerikler kullanıcılar tarafından oluşturulmaktadır ve platform yönetimi bu içeriklerin 
                  doğruluğunu garanti etmemektedir.
                </p>
              </motion.section>

              <motion.section 
                className="bg-amber-50 p-6 rounded-xl border border-amber-200"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
              >
                <h2 className="text-2xl font-bold text-amber-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🎓</span>
                  Eğitim Bilgileri
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Platformda paylaşılan üniversite ve bölüm bilgileri, kullanıcı deneyimlerine dayanmaktadır. 
                  Bu bilgiler resmi eğitim kurumlarının verileri değildir ve karar verme sürecinizde tek kaynak olarak 
                  kullanılmamalıdır. Önemli kararlarınızı vermeden önce mutlaka resmi kaynaklardan bilgi alınız.
                </p>
              </motion.section>

              <motion.section 
                className="bg-yellow-50 p-6 rounded-xl border border-yellow-200"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.0 }}
              >
                <h2 className="text-2xl font-bold text-yellow-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">💬</span>
                  Kullanıcı İçerikleri
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Platformda paylaşılan yorumlar ve değerlendirmeler, kullanıcıların kişisel deneyimlerini yansıtmaktadır. 
                  Bu içerikler herkesin deneyimini aynı şekilde yaşayacağı anlamına gelmez. Farklı dönemlerde, 
                  farklı koşullarda deneyimler değişebilir.
                </p>
              </motion.section>

              <motion.section 
                className="bg-red-50 p-6 rounded-xl border border-red-200"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.2 }}
              >
                <h2 className="text-2xl font-bold text-red-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">⚖️</span>
                  Sorumluluk Reddi
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Platform yönetimi, kullanıcıların platform üzerinden aldıkları kararlardan sorumlu değildir. 
                  Platformda paylaşılan bilgilerin kullanımından doğabilecek herhangi bir zarardan platform 
                  yönetimi sorumlu tutulamaz.
                </p>
              </motion.section>

              <motion.section 
                className="bg-blue-50 p-6 rounded-xl border border-blue-200"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.4 }}
              >
                <h2 className="text-2xl font-bold text-blue-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🔒</span>
                  Güvenlik ve Gizlilik
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Platform, kullanıcı gizliliğini korumak için gerekli önlemleri almaktadır. Ancak internet 
                  ortamında paylaşılan bilgilerin tam güvenliği garanti edilemez. Hassas bilgilerinizi 
                  paylaşırken dikkatli olmanızı öneririz.
                </p>
              </motion.section>

              <motion.section 
                className="bg-green-50 p-6 rounded-xl border border-green-200"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.6 }}
              >
                <h2 className="text-2xl font-bold text-green-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📞</span>
                  İletişim
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Bu yasal uyarı hakkında sorularınız varsa veya platform kullanımı ile ilgili endişeleriniz 
                  bulunuyorsa, lütfen bizimle iletişime geçin. Size yardımcı olmaktan memnuniyet duyarız.
                </p>
                <div className="mt-4">
                  <a 
                    href="/contact" 
                    className="inline-block px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    📧 İletişime Geç
                  </a>
                </div>
              </motion.section>
            </div>
          </motion.div>

          <motion.div 
            className="mt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.8 }}
          >
            <p className="text-sm text-gray-500">
              Son güncelleme: {new Date().toLocaleDateString('tr-TR')}
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Disclaimer; 