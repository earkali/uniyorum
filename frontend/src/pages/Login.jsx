import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { signInWithUsernameOrEmail } from '../services/firestore';
import { checkRateLimit, getLimitMessage } from '../utils/rateLimit';

const Login = () => {
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const { login, loginWithGoogle, resetPassword, requiresGoogleLogin, setRequiresGoogleLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setRequiresGoogleLogin(false);
    
    // Rate limit kontrolü
    const userIdentifier = emailOrUsername || 'anonymous';
    if (!checkRateLimit('login', userIdentifier)) {
      setError(getLimitMessage('login', userIdentifier));
      setLoading(false);
      return;
    }
    
    try {
      let user;
      
      // @ işareti varsa email, yoksa kullanıcı adı ile giriş yap
      if (emailOrUsername.includes('@')) {
        // Email ile normal giriş
        user = await login(emailOrUsername, password);
      } else {
        // Kullanıcı adı ile giriş (basit normalize)
        const normalizedUsername = emailOrUsername.toLowerCase().trim();
        user = await signInWithUsernameOrEmail(normalizedUsername, password);
      }

      // Firestore'dan kullanıcı profilini çek
      let isAdmin = false;
      try {
        const userDoc = await import('../services/firestore').then(m => m.getUserByNickname ? m.getUserByNickname(user.displayName || user.email.split('@')[0]) : null);
        if (userDoc && userDoc.role === 'admin') {
          isAdmin = true;
        }
      } catch (e) { /* ignore */ }

      
      // Kullanıcı durumunun güncellenmesi için kısa bir süre bekle
      setTimeout(() => {
        navigate('/');
      }, 100);
    } catch (err) {
      let errorMessage = 'Giriş başarısız';
      
      // Firebase hata mesajlarını Türkçe'ye çevir
      switch (err.code) {
        case 'auth/user-not-found':
          errorMessage = 'Bu kullanıcı adı veya e-posta ile kayıtlı kullanıcı bulunamadı';
          break;
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          errorMessage = 'Kullanıcı adı/e-posta veya şifre hatalı';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Geçersiz e-posta adresi';
          break;
        case 'auth/user-disabled':
          errorMessage = 'Bu hesap devre dışı bırakılmış';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Çok fazla başarısız giriş denemesi. Lütfen daha sonra tekrar deneyin';
          break;
        default:
          if (err.message.includes('Google ile giriş')) {
            errorMessage = 'Gmail kullanıcıları için Google ile giriş yapmanız gerekiyor. Şifre sıfırladıysanız tekrar deneyin.';
          } else {
            errorMessage = err.message || 'Giriş başarısız. Bilgilerinizi kontrol edin.';
          }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    
    try {
      await loginWithGoogle();
      // Google ile giriş yaptıktan sonra kullanıcı adı modalı çıkacak
      // Modal tamamlandıktan sonra ana sayfaya yönlendirilecek
      setTimeout(() => {
        navigate('/');
      }, 100);
    } catch (err) {
      let errorMessage = 'Google ile giriş başarısız';
      
      switch (err.code) {
        case 'auth/popup-closed-by-user':
          errorMessage = 'Giriş işlemi iptal edildi';
          break;
        case 'auth/popup-blocked':
          errorMessage = 'Popup engellendi. Lütfen popup engelleyiciyi kapatın';
          break;
        case 'auth/cancelled-popup-request':
          errorMessage = 'Giriş işlemi iptal edildi';
          break;
        default:
          errorMessage = err.message || 'Google ile giriş başarısız';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    setResetLoading(true);
    
    // Rate limit kontrolü
    const userIdentifier = resetEmail || 'anonymous';
    if (!checkRateLimit('passwordReset', userIdentifier)) {
      setError(getLimitMessage('passwordReset', userIdentifier));
      setResetLoading(false);
      return;
    }
    
    try {
      await resetPassword(resetEmail);
      setResetSuccess(true);
      setResetEmail('');
    } catch (err) {
      let errorMessage = 'Şifre sıfırlama başarısız';
      
      switch (err.code) {
        case 'auth/user-not-found':
          errorMessage = 'Bu e-posta adresi ile kayıtlı kullanıcı bulunamadı';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Geçersiz e-posta adresi';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Çok fazla deneme. Lütfen daha sonra tekrar deneyin';
          break;
        default:
          if (err.message.includes('Saatte maksimum 5 şifre sıfırlama')) {
            errorMessage = err.message;
          } else {
            errorMessage = err.message || 'Şifre sıfırlama başarısız';
          }
      }
      
      setError(errorMessage);
    } finally {
      setResetLoading(false);
    }
  };

  if (showResetForm) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="max-w-md w-full"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div 
            className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <motion.div 
              className="text-center mb-8"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.15 }}
            >
              <motion.div 
                className="w-20 h-20 bg-gradient-to-r from-red-600 to-pink-600 rounded-full mx-auto mb-4 flex items-center justify-center"
                whileHover={{ scale: 1.1, rotate: 360 }}
                transition={{ duration: 0.5 }}
              >
                <span className="text-white text-2xl">🔑</span>
              </motion.div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Şifre Sıfırlama
              </h2>
              <p className="text-gray-600">E-posta adresinizi girin</p>
            </motion.div>

            {resetSuccess ? (
              <motion.div 
                className="text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-green-600 text-center bg-green-50 p-4 rounded-xl border border-green-200 mb-6">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xl">✅</span>
                    <span className="font-medium">Şifre sıfırlama e-postası gönderildi!</span>
                  </div>
                  <p className="text-sm text-green-700 mt-2">
                    E-postanızı kontrol edin. Spam klasörünü de kontrol etmeyi unutmayın.
                  </p>
                </div>
                <motion.button
                  onClick={() => setShowResetForm(false)}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 transition-all duration-300 font-medium"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Giriş Sayfasına Dön
                </motion.button>
              </motion.div>
            ) : (
              <motion.form 
                className="space-y-6" 
                onSubmit={handlePasswordReset}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                {error && (
                  <motion.div 
                    className="text-red-600 text-center bg-red-50 p-4 rounded-xl border border-red-200"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-xl">⚠️</span>
                      <span className="font-medium">{error}</span>
                    </div>
                    {emailOrUsername.endsWith('@gmail.com') && error.includes('Google ile giriş') && (
                      <div className="mt-3 text-sm text-blue-600">
                        <p>Gmail kullanıcıları için Google ile giriş yapmanız önerilir.</p>
                        <p className="mt-1">Şifre sıfırladıysanız tekrar deneyebilirsiniz.</p>
                      </div>
                    )}
                  </motion.div>
                )}
                
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📧 E-posta Adresi
                  </label>
                  <motion.input
                    name="email"
                    type="email"
                    required
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    placeholder="ornek@email.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    whileFocus={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.4 }}
                >
                  <motion.button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full py-3 px-4 bg-gradient-to-r from-red-600 to-pink-600 text-white font-medium rounded-xl hover:from-red-700 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-red-500/20 disabled:opacity-50 transition-all duration-300 shadow-lg hover:shadow-xl"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {resetLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <motion.div 
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        Gönderiliyor...
                      </div>
                    ) : (
                      'Şifre Sıfırlama E-postası Gönder'
                    )}
                  </motion.button>
                </motion.div>

                <motion.div 
                  className="text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 1.6 }}
                >
                  <button
                    type="button"
                    onClick={() => setShowResetForm(false)}
                    className="text-blue-600 hover:text-blue-500 font-medium"
                  >
                    ← Giriş sayfasına dön
                  </button>
                </motion.div>
              </motion.form>
            )}
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 py-4 px-2 sm:px-3 lg:px-4">
      <motion.div 
        className="max-w-sm w-full"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div 
          className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-4 border border-white/20"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <motion.div 
            className="text-center mb-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
          >
            <motion.div 
              className="w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mx-auto mb-2 flex items-center justify-center"
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-white text-xl">🔐</span>
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              Hoş Geldiniz
            </h2>
            <p className="text-gray-600 text-sm">Hesabınıza giriş yapın</p>
          </motion.div>

          <motion.form 
            className="space-y-4" 
            onSubmit={handleSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            {error && (
              <motion.div 
                className="text-red-600 text-center bg-red-50 p-4 rounded-xl border border-red-200"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-center gap-2">
                  <span className="text-xl">⚠️</span>
                  <span className="font-medium">{error}</span>
                </div>
                {emailOrUsername.endsWith('@gmail.com') && error.includes('Google ile giriş') && (
                  <div className="mt-3 text-sm text-blue-600">
                    <p>Gmail kullanıcıları için Google ile giriş yapmanız önerilir.</p>
                    <p className="mt-1">Şifre sıfırladıysanız tekrar deneyebilirsiniz.</p>
                  </div>
                )}
              </motion.div>
            )}
            
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kullanıcı Adı veya E-posta Adresi *
                </label>
                <motion.input
                  type="text"
                  required
                  className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                  placeholder="Kullanıcı adı veya e-posta"
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.0 }}
                className="mt-6"
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🔒 Şifre
                </label>
                <motion.input
                  name="password"
                  type="password"
                  required
                  className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>
            </div>

            <motion.div 
              className="text-xs text-gray-400 text-center mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.2 }}
            >
              Kullanıcı adı veya e-posta ile giriş yapabilirsiniz.
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.4 }}
            >
              <motion.button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 transition-all duration-300 shadow-lg hover:shadow-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <motion.div 
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    Giriş Yapılıyor...
                  </div>
                ) : (
                  'Giriş Yap'
                )}
              </motion.button>
            </motion.div>

            {/* Şifre Sıfırlama Butonu */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.5 }}
            >
              <motion.button
                type="button"
                onClick={() => setShowResetForm(true)}
                className="w-full py-2 px-4 text-blue-600 hover:text-blue-700 font-medium rounded-lg hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                🔑 Şifremi Unuttum
              </motion.button>
            </motion.div>

            {/* Ayırıcı */}
            <motion.div 
              className="relative"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.6 }}
            >
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500 font-medium">veya</span>
              </div>
            </motion.div>

            {/* Sosyal Medya Giriş Butonları */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.8 }}
            >
              <motion.button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex justify-center items-center px-3 py-2 border-2 border-gray-200 rounded-lg shadow-sm bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 transition-all duration-300 font-medium"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <svg className="w-4 h-4 mr-3" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google ile Giriş Yap
              </motion.button>
            </motion.div>

            <motion.div 
              className="text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 2.0 }}
            >
              <a href="/register" className="text-blue-600 hover:text-blue-500 font-medium">
                Hesabınız yok mu? Kayıt olun
              </a>
            </motion.div>
          </motion.form>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login; 