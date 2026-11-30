import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Cookies = () => {
  const [cookiePreferences, setCookiePreferences] = useState({
    necessary: true,
    analytics: false,
    marketing: false,
    preferences: false
  });
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const cookieTypes = [
    {
      id: 'necessary',
      name: 'Gerekli Çerezler',
      description: 'Web sitesinin temel işlevlerini sağlamak için gereklidir. Bu çerezler olmadan site düzgün çalışmaz.',
      examples: ['Oturum yönetimi', 'Güvenlik', 'Temel site işlevleri'],
      required: true
    },
    {
      id: 'analytics',
      name: 'Analitik Çerezler',
      description: 'Site kullanımını analiz etmek ve performansı iyileştirmek için kullanılır.',
      examples: ['Ziyaretçi sayısı', 'Popüler sayfalar', 'Kullanıcı davranışları'],
      required: false
    },
    {
      id: 'marketing',
      name: 'Pazarlama Çerezleri',
      description: 'Size kişiselleştirilmiş reklamlar göstermek için kullanılır.',
      examples: ['Hedefli reklamlar', 'Sosyal medya entegrasyonu', 'Reklam performansı'],
      required: false
    },
    {
      id: 'preferences',
      name: 'Tercih Çerezleri',
      description: 'Site tercihlerinizi hatırlamak ve kişiselleştirilmiş deneyim sunmak için kullanılır.',
      examples: ['Dil tercihi', 'Tema seçimi', 'Bildirim ayarları'],
      required: false
    }
  ];

  const handleToggle = (id) => {
    if (id === 'necessary') return; // Gerekli çerezler kapatılamaz
    
    setCookiePreferences(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const showNotification = (msg, type = 'success') => {
    setMessage(msg);
    setMessageType(type);
    setShowMessage(true);
    
    // 3 saniye sonra mesajı kapat
    setTimeout(() => {
      setShowMessage(false);
    }, 3000);
  };

  const handleSavePreferences = () => {
    // Burada çerez tercihlerini kaydetme işlemi yapılacak
    showNotification('Çerez tercihleriniz kaydedildi!', 'success');
  };

  const handleAcceptAll = () => {
    setCookiePreferences({
      necessary: true,
      analytics: true,
      marketing: true,
      preferences: true
    });
    showNotification('Tüm çerezler kabul edildi!', 'success');
  };

  const handleRejectAll = () => {
    setCookiePreferences({
      necessary: true,
      analytics: false,
      marketing: false,
      preferences: false
    });
    showNotification('Sadece gerekli çerezler kabul edildi!', 'success');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Notification Modal */}
        <AnimatePresence>
          {showMessage && (
            <motion.div
              className="fixed top-4 right-4 z-50 max-w-sm"
              initial={{ opacity: 0, x: 300, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 300, scale: 0.8 }}
              transition={{ duration: 0.3 }}
            >
              <div className={`p-4 rounded-xl shadow-2xl border ${
                messageType === 'success' 
                  ? 'bg-green-50 border-green-200 text-green-800' 
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    {messageType === 'success' ? '✅' : '⚠️'}
                  </span>
                  <span className="font-medium">{message}</span>
                  <button
                    onClick={() => setShowMessage(false)}
                    className="ml-auto text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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
              className="w-20 h-20 bg-gradient-to-r from-teal-600 to-cyan-600 rounded-full mx-auto mb-4 flex items-center justify-center"
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-white text-2xl">🍪</span>
            </motion.div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Çerez Politikası
            </h1>
            <p className="text-lg text-gray-600">
              Gizliliğiniz bizim için önemli
            </p>
          </motion.div>

          <motion.div 
            className="prose prose-lg max-w-none mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="bg-blue-50 p-6 rounded-xl border border-blue-200 mb-6">
              <h2 className="text-2xl font-bold text-blue-800 mb-4 flex items-center gap-2">
                <span className="text-2xl">ℹ️</span>
                Çerezler Hakkında
              </h2>
              <p className="text-gray-700 leading-relaxed">
                Çerezler, web sitesinin daha iyi çalışması ve size daha iyi bir deneyim sunması için kullanılan küçük metin dosyalarıdır. 
                Bu dosyalar cihazınızda saklanır ve siteyi tekrar ziyaret ettiğinizde kullanılır.
              </p>
            </div>
          </motion.div>

          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            {cookieTypes.map((type, index) => (
              <motion.div
                key={type.id}
                className="bg-gradient-to-r from-white to-gray-50 p-6 rounded-xl border border-gray-200"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">
                        {type.name}
                      </h3>
                      {type.required && (
                        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                          Gerekli
                        </span>
                      )}
                    </div>
                    <p className="text-gray-700 mb-3 leading-relaxed">
                      {type.description}
                    </p>
                    <div className="text-sm text-gray-600">
                      <strong>Örnekler:</strong> {type.examples.join(', ')}
                    </div>
                  </div>
                  <div className="ml-4">
                    <motion.button
                      onClick={() => handleToggle(type.id)}
                      disabled={type.required}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                        cookiePreferences[type.id] 
                          ? 'bg-teal-600' 
                          : 'bg-gray-200'
                      } ${type.required ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      whileHover={!type.required ? { scale: 1.05 } : {}}
                      whileTap={!type.required ? { scale: 0.95 } : {}}
                    >
                      <motion.span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          cookiePreferences[type.id] ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div 
            className="mt-8 p-6 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl border border-teal-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.2 }}
          >
            <h2 className="text-2xl font-bold text-teal-800 mb-4 flex items-center gap-2">
              <span className="text-2xl">⚙️</span>
              Çerez Tercihleri
            </h2>
            <p className="text-gray-700 mb-6">
              Aşağıdaki butonları kullanarak çerez tercihlerinizi yönetebilirsiniz. 
              Tercihlerinizi değiştirmek istediğinizde bu sayfayı tekrar ziyaret edebilirsiniz.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <motion.button
                onClick={handleAcceptAll}
                className="px-6 py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-medium rounded-xl hover:from-teal-700 hover:to-cyan-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                ✅ Tümünü Kabul Et
              </motion.button>
              
              <motion.button
                onClick={handleRejectAll}
                className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-medium rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                ❌ Sadece Gerekli
              </motion.button>
              
              <motion.button
                onClick={handleSavePreferences}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                💾 Tercihleri Kaydet
              </motion.button>
            </div>
          </motion.div>

          <motion.div 
            className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-800"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.4 }}
          >
            <div className="flex items-center gap-2">
              <span className="text-xl">⚠️</span>
              <span>
                <strong>Önemli:</strong> Gerekli çerezler site işlevselliği için zorunludur ve kapatılamaz. 
                Diğer çerez türlerini kapatabilirsiniz, ancak bu durumda bazı özellikler düzgün çalışmayabilir.
              </span>
            </div>
          </motion.div>

          <motion.div 
            className="mt-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.6 }}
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

export default Cookies; 