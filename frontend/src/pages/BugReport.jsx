import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { addFormSubmission } from '../services/firestore';

const BugReport = () => {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    name: currentUser?.displayName || '',
    email: currentUser?.email || '',
    bugType: 'functionality',
    severity: 'medium',
    page: '',
    description: '',
    steps: '',
    expected: '',
    actual: '',
    browser: '',
    device: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const bugTypes = [
    { value: 'functionality', label: 'İşlevsellik Hatası', icon: '🔧' },
    { value: 'ui', label: 'Arayüz Sorunu', icon: '🎨' },
    { value: 'performance', label: 'Performans Sorunu', icon: '⚡' },
    { value: 'security', label: 'Güvenlik Sorunu', icon: '🔒' },
    { value: 'accessibility', label: 'Erişilebilirlik Sorunu', icon: '♿' },
    { value: 'other', label: 'Diğer', icon: '❓' }
  ];

  const severityLevels = [
    { value: 'low', label: 'Düşük', icon: '🟢', description: 'Küçük görsel sorunlar' },
    { value: 'medium', label: 'Orta', icon: '🟡', description: 'Bazı işlevler etkileniyor' },
    { value: 'high', label: 'Yüksek', icon: '🟠', description: 'Önemli işlevler çalışmıyor' },
    { value: 'critical', label: 'Kritik', icon: '🔴', description: 'Platform kullanılamıyor' }
  ];

  const browsers = [
    'Chrome', 'Firefox', 'Safari', 'Edge', 'Opera', 'Diğer'
  ];

  const devices = [
    'Masaüstü', 'Laptop', 'Tablet', 'Mobil', 'Diğer'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await addFormSubmission({
        type: 'bug',
        ...formData
      });
      setSuccess(true);
      setFormData({
        name: currentUser?.displayName || '',
        email: currentUser?.email || '',
        bugType: 'functionality',
        severity: 'medium',
        page: '',
        description: '',
        steps: '',
        expected: '',
        actual: '',
        browser: '',
        device: ''
      });
    } catch (err) {
      setError('Hata raporu gönderilemedi. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20 text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div 
              className="w-20 h-20 bg-gradient-to-r from-green-600 to-emerald-600 rounded-full mx-auto mb-6 flex items-center justify-center"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <span className="text-white text-3xl">✅</span>
            </motion.div>
            
            <motion.h1 
              className="text-3xl font-bold text-gray-900 mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              Teşekkürler!
            </motion.h1>
            
            <motion.p 
              className="text-lg text-gray-600 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              Hata raporunuz başarıyla gönderildi. Teknik ekibimiz en kısa sürede inceleyecek ve size dönüş yapacaktır.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <button
                onClick={() => setSuccess(false)}
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Yeni Hata Raporu Gönder
              </button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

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
              className="w-20 h-20 bg-gradient-to-r from-red-600 to-orange-600 rounded-full mx-auto mb-4 flex items-center justify-center"
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-white text-2xl">🐛</span>
            </motion.div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Hata Raporu
            </h1>
            <p className="text-lg text-gray-600">
              Karşılaştığınız sorunu bize bildirin
            </p>
          </motion.div>

          <motion.form 
            onSubmit={handleSubmit}
            className="space-y-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {error && (
              <motion.div 
                className="text-red-600 bg-red-50 p-4 rounded-xl border border-red-200"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚠️</span>
                  <span className="font-medium">{error}</span>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🐛 Hata Türü
                </label>
                <motion.select
                  name="bugType"
                  value={formData.bugType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  {bugTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </motion.select>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ⚠️ Önem Derecesi
                </label>
                <motion.select
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  {severityLevels.map(level => (
                    <option key={level.value} value={level.value}>
                      {level.icon} {level.label} - {level.description}
                    </option>
                  ))}
                </motion.select>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.0 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  👤 Adınız
                </label>
                <motion.input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                  placeholder="Adınız"
                  required
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.2 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📧 E-posta Adresiniz
                </label>
                <motion.input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                  placeholder="ornek@email.com"
                  required
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 1.4 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">
                📄 Hatanın Oluştuğu Sayfa
              </label>
              <motion.input
                type="text"
                name="page"
                value={formData.page}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                placeholder="Örn: /uni/istanbul-universitesi"
                required
                whileFocus={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 1.6 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">
                📝 Hata Açıklaması
              </label>
              <motion.textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm resize-none"
                placeholder="Hatayı detaylı bir şekilde açıklayın..."
                required
                whileFocus={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 1.8 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">
                📋 Adım Adım Tekrarlama
              </label>
              <motion.textarea
                name="steps"
                value={formData.steps}
                onChange={handleChange}
                rows="4"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm resize-none"
                placeholder="1. Ana sayfaya gidin&#10;2. Arama yapın&#10;3. Sonuca tıklayın&#10;..."
                required
                whileFocus={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              />
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 2.0 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ✅ Beklenen Davranış
                </label>
                <motion.textarea
                  name="expected"
                  value={formData.expected}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm resize-none"
                  placeholder="Ne olması gerekiyordu?"
                  required
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 2.2 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ❌ Gerçekleşen Davranış
                </label>
                <motion.textarea
                  name="actual"
                  value={formData.actual}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm resize-none"
                  placeholder="Ne oldu?"
                  required
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 2.4 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🌐 Tarayıcı
                </label>
                <motion.select
                  name="browser"
                  value={formData.browser}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <option value="">Tarayıcı seçin</option>
                  {browsers.map(browser => (
                    <option key={browser} value={browser}>{browser}</option>
                  ))}
                </motion.select>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 2.6 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📱 Cihaz
                </label>
                <motion.select
                  name="device"
                  value={formData.device}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-500/20 focus:border-red-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <option value="">Cihaz seçin</option>
                  {devices.map(device => (
                    <option key={device} value={device}>{device}</option>
                  ))}
                </motion.select>
              </motion.div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 bg-gradient-to-r from-red-600 to-orange-600 text-white font-medium rounded-xl hover:from-red-700 hover:to-orange-700 focus:outline-none focus:ring-4 focus:ring-red-500/20 disabled:opacity-50 transition-all duration-300 shadow-lg hover:shadow-xl"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 2.8 }}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <motion.div 
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  Gönderiliyor...
                </div>
              ) : (
                '🐛 Hata Raporu Gönder'
              )}
            </motion.button>
          </motion.form>

          <motion.div 
            className="mt-8 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 3.0 }}
          >
            <div className="flex items-center gap-2">
              <span className="text-xl">ℹ️</span>
              <span>
                <strong>Bilgi:</strong> Hata raporunuz teknik ekibimiz tarafından incelenecek ve en kısa sürede çözülecektir.
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default BugReport; 