import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, collection, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { normalizeUsername } from '../services/firestore';

const AuthContext = createContext();

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [needsUsername, setNeedsUsername] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  const [requiresGoogleLogin, setRequiresGoogleLogin] = useState(false);

  // Kullanıcı profilini Firestore'dan getir
  const fetchUserProfile = async (user) => {
    try {
      if (import.meta.env.DEV) {
        console.log('Fetching user profile for:', user.email, 'displayName:', user.displayName);
      }
      
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        if (import.meta.env.DEV) {
          console.log('User profile exists, loading...');
        }
        const userData = userSnap.data();
        setUserProfile({ uid: user.uid, ...userData });
        setNeedsUsername(false);
        setPendingUser(null);
      } else {
        if (import.meta.env.DEV) {
          console.log('User profile does not exist');
        }
        // Kullanıcı profili yoksa, Google kullanıcısı için username iste
        if (user.providerData.some(provider => provider.providerId === 'google.com')) {
          setNeedsUsername(true);
          setPendingUser(user);
          setUserProfile(null);
        } else {
          if (import.meta.env.DEV) {
            console.log('Email/password user should already have profile');
          }
          // Email/password kullanıcısı için profil oluştur
          setUserProfile({ uid: user.uid, email: user.email, displayName: user.displayName });
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setUserProfile(null);
    }
  };

  // Kayıt ol
  const register = async (email, password, displayName, nickname) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Firebase Auth profilini güncelle
      await updateProfile(user, {
        displayName: displayName
      });

      // Firestore'da kullanıcı profilini oluştur
      const userRef = doc(db, 'users', user.uid);
      const normalizedNickname = normalizeUsername(nickname);
      const userProfile = {
        email: email,
        displayName: displayName,
        nickname: normalizedNickname, // Normalize edilmiş kullanıcı adı
        bio: '',
        location: '',
        website: '',
        role: 'user', // Varsayılan rol
        emailVerified: false,
        loginMethod: 'email', // Giriş yöntemini belirt
        hasResetPassword: false, // Şifre sıfırlama durumu
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(userRef, userProfile);

      return user;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  // Giriş yap
  const login = async (email, password) => {
    try {
      // Gmail kullanıcıları için özel kontrol
      if (email.endsWith('@gmail.com')) {
        try {
          const usersRef = collection(db, 'users');
          const q = query(usersRef, where('email', '==', email));
          const querySnapshot = await getDocs(q);
          
          if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            const userData = userDoc.data();
            // Eğer kullanıcı Google ile kayıt olmuş ve şifre sıfırlamamışsa
            if (userData.loginMethod === 'google' && !userData.hasResetPassword) {
              setRequiresGoogleLogin(true);
              throw new Error('Gmail kullanıcıları için Google ile giriş yapmanız gerekiyor');
            }
          }
        } catch (firestoreError) {
          console.warn('Firestore query failed during login check:', firestoreError);
          // Firestore sorgusu başarısız olsa bile normal giriş denemesi yap
        }
      }

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  // Google ile giriş yap
  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      provider.addScope('email');
      provider.addScope('profile');
      
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        setNeedsUsername(true);
        setPendingUser(user);
        setUserProfile(null);
      } else {
        const existingData = userSnap.data();
        if (existingData.email.endsWith('@gmail.com')) {
          await updateDoc(userRef, {
            loginMethod: 'google',
            updatedAt: serverTimestamp()
          });
        }
      }
      
      return user;
    } catch (error) {
      console.error('Google login error:', error);
      // Hata mesajını Türkçeleştir
      if (error.code === 'auth/user-cancelled' || error.message?.includes('IdP denied access')) {
        throw new Error('Google ile giriş işlemi iptal edildi. Lütfen tekrar deneyin.');
      }
      throw error;
    }
  };

  // IP adresini al
  const getClientIP = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      console.warn('IP adresi alınamadı:', error);
      return 'unknown';
    }
  };

  // Şifre sıfırlama rate limiting kontrolü
  const checkPasswordResetLimit = async (ip) => {
    try {
      const resetRef = doc(db, 'passwordResetAttempts', ip);
      const resetSnap = await getDoc(resetRef);
      
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      
      if (resetSnap.exists()) {
        const data = resetSnap.data();
        const attempts = data.attempts.filter(timestamp => timestamp.toDate() > oneHourAgo);
        
        if (attempts.length >= 5) {
          throw new Error('Saatte maksimum 5 şifre sıfırlama denemesi yapabilirsiniz. Lütfen daha sonra tekrar deneyin.');
        }
        
        // Yeni denemeyi ekle
        attempts.push(now);
        await updateDoc(resetRef, {
          attempts: attempts,
          lastAttempt: now
        });
      } else {
        // İlk deneme
        await setDoc(resetRef, {
          ip: ip,
          attempts: [now],
          lastAttempt: now
        });
      }
      
      return true;
    } catch (error) {
      console.warn('Rate limiting check failed, continuing without rate limiting:', error);
      // Firestore izin hatası durumunda rate limiting'i atla
      return true;
    }
  };

  // Şifre sıfırlama emaili gönder
  const resetPassword = async (email) => {
    try {
      // IP bazlı rate limiting kontrolü (opsiyonel)
      try {
        const clientIP = await getClientIP();
        await checkPasswordResetLimit(clientIP);
      } catch (rateLimitError) {
        console.warn('Rate limiting failed, continuing with password reset:', rateLimitError);
        // Rate limiting başarısız olsa bile şifre sıfırlama devam etsin
      }

      // Gmail kullanıcıları için şifre sıfırlama durumunu güncelle
      // Sadece giriş yapmış kullanıcılar için güncelleme yap
      if (email.endsWith('@gmail.com') && currentUser) {
        try {
          // Önce kullanıcıyı email ile bul
          const usersRef = collection(db, 'users');
          const q = query(usersRef, where('email', '==', email));
          const querySnapshot = await getDocs(q);
          
          if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            await updateDoc(doc(db, 'users', userDoc.id), {
              hasResetPassword: true,
              updatedAt: serverTimestamp()
            });
          }
        } catch (firestoreError) {
          console.warn('Firestore update failed during password reset:', firestoreError);
          // Firestore güncellemesi başarısız olsa bile şifre sıfırlama devam etsin
        }
      }

      try {
        const actionCodeSettings = {
          url: import.meta.env.VITE_APP_URL || window.location.origin,
          handleCodeInApp: false,
        };

        await sendPasswordResetEmail(auth, email, actionCodeSettings);
      } catch (actionCodeError) {
        console.warn('Action code settings failed, retrying without:', actionCodeError);
        await sendPasswordResetEmail(auth, email);
      }

      return { success: true };
    } catch (error) {
      console.error('Password reset error:', error);
      throw error;
    }
  };

  // Email doğrulama emaili tekrar gönder
  const resendVerificationEmail = async () => {
    try {
      if (!currentUser) throw new Error('Kullanıcı giriş yapmamış');
      await sendEmailVerification(currentUser);
      return { success: true };
    } catch (error) {
      console.error('Resend verification error:', error);
      throw error;
    }
  };

  // Çıkış yap
  const logout = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
      setNeedsUsername(false);
      setPendingUser(null);
      setRequiresGoogleLogin(false);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  // Kullanıcı adını tamamla (Google ile giriş için)
  const completeUsername = async (username) => {
    try {
      if (!pendingUser) throw new Error('Bekleyen kullanıcı bulunamadı');

      // Firebase Auth profilini güncelle
      await updateProfile(pendingUser, {
        displayName: username
      });

      // Firestore'da kullanıcı profilini oluştur
      const userRef = doc(db, 'users', pendingUser.uid);
      const normalizedUsernameValue = normalizeUsername(username);
      const userProfile = {
        email: pendingUser.email,
        displayName: username,
        nickname: normalizedUsernameValue,
        bio: '',
        location: '',
        website: '',
        role: 'user',
        emailVerified: pendingUser.emailVerified,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(userRef, userProfile);
      
      // State'i güncelle
      setUserProfile({
        uid: pendingUser.uid,
        ...userProfile
      });
      setNeedsUsername(false);
      setPendingUser(null);

      return { success: true };
    } catch (error) {
      console.error('Error completing username:', error);
      throw error;
    }
  };

  // Kullanıcı profilini güncelle
  const updateUserProfile = async (profileData) => {
    try {
      if (!currentUser) throw new Error('Kullanıcı giriş yapmamış');

      const userRef = doc(db, 'users', currentUser.uid);
      const updateData = {
        ...profileData,
        updatedAt: serverTimestamp()
      };

      await updateDoc(userRef, updateData);

      // Local state'i güncelle
      setUserProfile(prev => ({
        ...prev,
        ...updateData
      }));

      return { success: true };
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  };

  // Auth state değişikliklerini dinle
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        await fetchUserProfile(user);
      } else {
        setUserProfile(null);
        setNeedsUsername(false);
        setPendingUser(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    register,
    login,
    loginWithGoogle,
    logout,
    updateUserProfile,
    completeUsername,
    needsUsername,
    loading,
    resetPassword,
    resendVerificationEmail,
    requiresGoogleLogin,
    setRequiresGoogleLogin
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export { useAuth, AuthProvider };