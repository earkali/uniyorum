import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
  setDoc
} from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from '../config/firebase';

// Türkçe karakterleri doğru şekilde küçültmek için özel fonksiyon
function turkishToLower(text) {
  return text.toLocaleLowerCase('tr-TR');
}

// ===== ARAMA SERVİSLERİ =====

// Türkçe karakter normalizasyonu
const normalizeTurkishText = (text) => {
  return text
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/i̇/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i');
};

// Logo dosya adını bul
const findLogoFileName = (universityName) => {
  if (!universityName) return null;
  
  // Üniversite adını logo dosya adı formatına çevir
  const logoFileName = universityName
    .toUpperCase()
    .replace(/Ğ/g, 'G')
    .replace(/Ü/g, 'U')
    .replace(/Ş/g, 'S')
    .replace(/İ/g, 'I')
    .replace(/Ö/g, 'O')
    .replace(/Ç/g, 'C')
    .replace(/İ/g, 'I')
    .replace(/ı/g, 'I')
    .replace(/ğ/g, 'G')
    .replace(/ü/g, 'U')
    .replace(/ş/g, 'S')
    .replace(/i̇/g, 'I')
    .replace(/ö/g, 'O')
    .replace(/ç/g, 'C')
    + '.png';
  
  return logoFileName;
};

// Üniversite logosunu al (ID ile)
const getUniversityLogo = (universityId, universitiesSnapshot) => {
  if (!universityId) return null;
  const universityDoc = universitiesSnapshot.docs.find(doc => doc.id === universityId);
  if (universityDoc) {
    const uniData = universityDoc.data();
    if (uniData.logo) {
      return uniData.logo;
    }
    return findLogoFileName(uniData.name);
  }
  return null;
};

// Bölüm arama fonksiyonu
export const searchDepartments = async (searchQuery) => {
  try {
    const searchTerm = turkishToLower(searchQuery.trim());
    if (searchTerm.length < 2) return [];

    const departmentsRef = collection(db, 'departments');
    const universitiesRef = collection(db, 'universities');
    
    const results = [];
    
    // Üniversite araması
    const universitiesQuery = query(universitiesRef, orderBy('name'));
    const universitiesSnapshot = await getDocs(universitiesQuery);
    
    universitiesSnapshot.forEach((doc) => {
      const university = { id: doc.id, ...doc.data() };
      const universityName = turkishToLower(university.name);
      const universityLocation = turkishToLower(university.location || '');
      
      if (universityName.includes(searchTerm) || universityLocation.includes(searchTerm)) {
        // Logo dosya adını bul veya Firestore'daki logo alanını kullan
        const logo = university.logo || findLogoFileName(university.name);
        results.push({
          ...university,
          logo, // Logo dosya adını veya URL'yi kullan
          matchType: 'üniversite'
        });
      }
    });

    // Bölüm araması
    const departmentsQuery = query(departmentsRef, orderBy('name'));
    const departmentsSnapshot = await getDocs(departmentsQuery);
    
    departmentsSnapshot.forEach((doc) => {
      const department = { id: doc.id, ...doc.data() };
      const departmentName = turkishToLower(department.name);
      const universityName = turkishToLower(department.university || '');
      
      if (departmentName.includes(searchTerm) || universityName.includes(searchTerm)) {
        // Bölüm için logo: önce bölümde varsa onu kullan, yoksa üniversite dokümanındaki logo, o da yoksa dosya adı
        let logo = department.logo || null;
        if (!logo && department.universityId) {
          logo = getUniversityLogo(department.universityId, universitiesSnapshot);
        }
        // Eğer universityId ile bulamazsa, üniversite adıyla da arama yap (case-insensitive)
        if (!logo && department.university) {
          const universityDoc = universitiesSnapshot.docs.find(uniDoc => turkishToLower(uniDoc.data().name) === universityName);
          if (universityDoc) {
            const uniData = universityDoc.data();
            logo = uniData.logo || findLogoFileName(uniData.name);
          }
        }
        if (!logo && department.university) {
          logo = findLogoFileName(department.university);
        }
        results.push({
          ...department,
          logo,
          matchType: 'bölüm'
        });
      }
    });

    // Önlisans programları araması
    const associateProgramsRef = collection(db, 'associatePrograms');
    const associateProgramsQuery = query(associateProgramsRef);
    const associateProgramsSnapshot = await getDocs(associateProgramsQuery);
    associateProgramsSnapshot.forEach((doc) => {
      const program = { id: doc.id, ...doc.data() };
      const programName = turkishToLower(program.name);
      const universityName = turkishToLower(program.university || '');
      if (programName.includes(searchTerm) || universityName.includes(searchTerm)) {
        // Program için logo: önce programda varsa onu kullan, yoksa üniversite dokümanındaki logo, o da yoksa dosya adı
        let logo = program.logo || null;
        let universityName = program.university || '';
        
        if (!logo && program.universityId) {
          logo = getUniversityLogo(program.universityId, universitiesSnapshot);
          // Üniversite adını da al
          const universityDoc = universitiesSnapshot.docs.find(uniDoc => uniDoc.id === program.universityId);
          if (universityDoc && !universityName) {
            universityName = universityDoc.data().name;
          }
        }
        if (!logo && program.university) {
          const universityDoc = universitiesSnapshot.docs.find(uniDoc => turkishToLower(uniDoc.data().name) === universityName);
          if (universityDoc) {
            const uniData = universityDoc.data();
            logo = uniData.logo || findLogoFileName(uniData.name);
          }
        }
        if (!logo && program.university) {
          logo = findLogoFileName(program.university);
        }
        results.push({
          ...program,
          logo,
          university: universityName,
          matchType: 'onlisans'
        });
      }
    });

    // Sonuçları sırala ve limit uygula
    if (import.meta.env.DEV) {
      console.log('Arama Sonuçları:', results.map(r => ({ 
        id: r.id, 
        name: r.name, 
        matchType: r.matchType,
        university: r.university || r.universityName || 'N/A'
      })));
    }
    return results.slice(0, 20);
  } catch (error) {
    console.error('Error searching departments:', error);
    return [];
  }
};

// Kullanıcı arama fonksiyonu
export const searchUsers = async (searchQuery) => {
  try {
    const searchTerm = turkishToLower(searchQuery.trim());
    if (searchTerm.length < 2) return [];

    const usersRef = collection(db, 'users');
    const usersQuery = query(usersRef, orderBy('nickname'));
    const usersSnapshot = await getDocs(usersQuery);
    
    const results = [];
    usersSnapshot.forEach((doc) => {
      const user = { id: doc.id, ...doc.data() };
      const nickname = turkishToLower(user.nickname || '');
      const displayName = turkishToLower(user.displayName || '');
      
      // Sadece nickname ve displayName ile arama yap, email'i dahil etme
      if (nickname.includes(searchTerm) || displayName.includes(searchTerm)) {
        results.push({
          ...user,
          matchType: 'kullanıcı'
        });
      }
    });

    return results.slice(0, 10);
  } catch (error) {
    console.error('Error searching users:', error);
    return [];
  }
};

// ===== ÜNİVERSİTE SERVİSLERİ =====

// Tüm üniversiteleri getir
export const getUniversities = async () => {
  try {
    const universitiesRef = collection(db, 'universities');
    const q = query(universitiesRef, orderBy('name'));
    const querySnapshot = await getDocs(q);
    
    const universities = [];
    querySnapshot.forEach((doc) => {
      universities.push({ id: doc.id, ...doc.data() });
    });
    
    return universities;
  } catch (error) {
    console.error('Error getting universities:', error);
    throw error;
  }
};

// ID ile üniversite getir
export const getUniversityById = async (id) => {
  try {
    const universityRef = doc(db, 'universities', id);
    const universitySnap = await getDoc(universityRef);
    
    if (universitySnap.exists()) {
      return { id: universitySnap.id, ...universitySnap.data() };
    } else {
      throw new Error('Üniversite bulunamadı');
    }
  } catch (error) {
    console.error('Error getting university:', error);
    throw error;
  }
};

// Slug ile üniversite getir
export const getUniversityBySlug = async (slug) => {
  try {
    const universitiesRef = collection(db, 'universities');
    const q = query(universitiesRef, where('slug', '==', slug));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    } else {
      throw new Error('Üniversite bulunamadı');
    }
  } catch (error) {
    console.error('Error getting university by slug:', error);
    throw error;
  }
};

// Üniversite oluştur (Admin için)
export const createUniversity = async (universityData) => {
  try {
    const universitiesRef = collection(db, 'universities');
    const docRef = await addDoc(universitiesRef, {
      ...universityData,
      createdAt: serverTimestamp()
    });
    return { id: docRef.id, ...universityData };
  } catch (error) {
    console.error('Error creating university:', error);
    throw error;
  }
};

// ===== YORUM SERVİSLERİ =====

// Üniversite yorumlarını getir
export const getUniversityReviews = async (universityId) => {
  try {
    const reviewsRef = collection(db, 'reviews');
    const q = query(
      reviewsRef, 
      where('universityId', '==', universityId),
      where('status', '==', 'APPROVED')
    );
    const querySnapshot = await getDocs(q);
    
    const reviews = [];
    querySnapshot.forEach((doc) => {
      reviews.push({ id: doc.id, ...doc.data() });
    });
    
    // Manuel olarak tarihe göre sırala
    reviews.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() ? a.createdAt.toDate() : new Date(a.createdAt);
      const dateB = b.createdAt?.toDate?.() ? b.createdAt.toDate() : new Date(b.createdAt);
      return dateB - dateA;
    });
    
    return reviews;
  } catch (error) {
    console.error('Error getting university reviews:', error.code, error.message);
    throw error;
  }
};

// Kullanıcının yorumlarını getir
export const getUserReviews = async (userId) => {
  try {
    // Üniversite yorumlarını getir
    const reviewsRef = collection(db, 'reviews');
    const reviewsQuery = query(
      reviewsRef, 
      where('userId', '==', userId)
    );
    const reviewsSnapshot = await getDocs(reviewsQuery);
    
    // Bölüm yorumlarını getir
    let departmentReviewsSnapshot = null;
    try {
      const departmentReviewsRef = collection(db, 'departmentReviews');
      
      const departmentReviewsQuery = query(
        departmentReviewsRef, 
        where('userId', '==', userId)
      );
      departmentReviewsSnapshot = await getDocs(departmentReviewsQuery);
      
      const sortedDocs = departmentReviewsSnapshot.docs.sort((a, b) => {
        const dateA = a.data().createdAt?.toDate?.() || new Date(a.data().createdAt);
        const dateB = b.data().createdAt?.toDate?.() || new Date(b.data().createdAt);
        return dateB - dateA;
      });
      departmentReviewsSnapshot = {
        docs: sortedDocs
      };
    } catch (error) {
      console.warn('DepartmentReviews collection not found or empty:', error);
      console.error('Error details:', error.code, error.message);
      departmentReviewsSnapshot = { docs: [] };
    }
    
    const allReviews = [];
    
    // Üniversite yorumlarını işle
    for (const docSnapshot of reviewsSnapshot.docs) {
      const reviewData = { id: docSnapshot.id, ...docSnapshot.data(), type: 'university' };
      
      // Üniversite bilgisini getir
      if (reviewData.universityId) {
        try {
          const universityRef = doc(db, 'universities', reviewData.universityId);
          const universitySnap = await getDoc(universityRef);
          if (universitySnap.exists()) {
            const universityData = universitySnap.data();
            reviewData.university = { 
              id: universitySnap.id, 
              slug: universityData.slug || universitySnap.id, // slug yoksa ID kullan
              ...universityData 
            };
          }
        } catch (e) {
          console.warn('Error fetching university data:', e);
        }
      }
      
      allReviews.push(reviewData);
    }
    
    // Bölüm yorumlarını işle
    for (const docSnapshot of departmentReviewsSnapshot.docs) {
      const reviewData = { id: docSnapshot.id, ...docSnapshot.data(), type: 'department' };
      
      // Bölüm bilgisini getir
      if (reviewData.departmentId) {
        try {
          const departmentRef = doc(db, 'departments', reviewData.departmentId);
          const departmentSnap = await getDoc(departmentRef);
          if (departmentSnap.exists()) {
            reviewData.department = { id: departmentSnap.id, ...departmentSnap.data() };
            
            // Bölümün üniversite bilgisini de getir
            if (reviewData.department.universityId) {
              try {
                const universityRef = doc(db, 'universities', reviewData.department.universityId);
                const universitySnap = await getDoc(universityRef);
                if (universitySnap.exists()) {
                  const universityData = universitySnap.data();
                  reviewData.university = { 
                    id: universitySnap.id, 
                    slug: universityData.slug || universitySnap.id, // slug yoksa ID kullan
                    ...universityData 
                  };
                }
              } catch (e) {
                console.warn('Error fetching university data for department:', e);
              }
            }
          } else {
            console.warn('Department not found for ID:', reviewData.departmentId);
          }
        } catch (e) {
          console.warn('Error fetching department data:', e);
        }
      } else {
        console.warn('Department review has no departmentId:', reviewData);
      }
      
      allReviews.push(reviewData);
    }
    
    // Tarihe göre sırala
    allReviews.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt);
      return dateB - dateA;
    });
    
    return allReviews;
  } catch (error) {
    console.error('Error getting user reviews:', error);
    // Hata durumunda boş array döndür
    return [];
  }
};

// Yorum oluştur
export const createReview = async (reviewData) => {
  try {
    const reviewsRef = collection(db, 'reviews');
    // Kullanıcı bilgilerini al
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Kullanıcı giriş yapmamış');
    }

    // Email doğrulama kontrolü
    if (!currentUser.emailVerified) {
      throw new Error('Yorum yapabilmek için e-posta adresinizi doğrulamanız gerekiyor. Lütfen e-posta kutunuzu kontrol edin.');
    }

    // Kullanıcı profili yoksa oluştur
    const userRef = doc(db, 'users', currentUser.uid);
    const userSnap = await getDoc(userRef);
    let userNickname = '';
    if (!userSnap.exists()) {
      // Google ile giriş yapan kullanıcılar için nickname oluşturma
      if (currentUser.providerData.some(provider => provider.providerId === 'google.com')) {
        // Google kullanıcıları için nickname oluşturma - kullanıcıdan istenecek
        userNickname = normalizeUsername(currentUser.displayName || currentUser.email.split('@')[0]);
      } else {
        // Email/şifre ile kayıt olan kullanıcılar için
        userNickname = normalizeUsername(currentUser.displayName || currentUser.email.split('@')[0]);
      }
      
      await setDoc(userRef, {
        email: currentUser.email,
        displayName: currentUser.displayName || '',
        nickname: userNickname,
        emailVerified: currentUser.emailVerified,
        loginMethod: currentUser.providerData.some(provider => provider.providerId === 'google.com') ? 'google' : 'email',
        createdAt: new Date(),
        updatedAt: new Date()
      });
    } else {
      const userData = userSnap.data();
      userNickname = normalizeUsername(userData.nickname || currentUser.displayName || currentUser.email.split('@')[0]);
      // Kullanıcı profili varsa emailVerified durumunu güncelle
      if (userData.emailVerified !== currentUser.emailVerified) {
        await updateDoc(userRef, {
          emailVerified: currentUser.emailVerified,
          updatedAt: new Date()
        });
      }
    }

    let universitySlug = undefined;
    if (reviewData.universityId) {
      try {
        const universityRef = doc(db, 'universities', reviewData.universityId);
        const universitySnap = await getDoc(universityRef);
        if (universitySnap.exists()) {
          universitySlug = universitySnap.data().slug;
        }
      } catch (e) { /* ignore */ }
    }

    const reviewDoc = {
      ...reviewData,
      userId: currentUser.uid,
      userEmail: currentUser.email,
      userNickname,
      status: 'PENDING',
      createdAt: serverTimestamp(),
      ...(universitySlug ? { universitySlug } : {})
    };

    const docRef = await addDoc(reviewsRef, reviewDoc);
    
    return { 
      id: docRef.id, 
      ...reviewData,
      userId: currentUser.uid,
      userEmail: currentUser.email,
      status: 'PENDING'
    };
  } catch (error) {
    console.error('Error creating review:', error);
    console.error('Error details:', error.code, error.message);
    throw error;
  }
};

// Yorum güncelle
export const updateReview = async (reviewId, reviewData) => {
  try {
    const reviewRef = doc(db, 'reviews', reviewId);
    await updateDoc(reviewRef, {
      ...reviewData,
      updatedAt: serverTimestamp()
    });
    return { id: reviewId, ...reviewData };
  } catch (error) {
    console.error('Error updating review:', error);
    throw error;
  }
};

// Yorum sil
export const deleteReview = async (reviewId) => {
  try {
    const reviewRef = doc(db, 'reviews', reviewId);
    await deleteDoc(reviewRef);
    return { success: true };
  } catch (error) {
    console.error('Error deleting review:', error);
    throw error;
  }
};

export const deleteDepartmentReview = async (reviewId) => {
  try {
    const reviewRef = doc(db, 'departmentReviews', reviewId);
    await deleteDoc(reviewRef);
    return { success: true };
  } catch (error) {
    console.error('Error deleting department review:', error);
    throw error;
  }
};

// ===== KULLANICI SERVİSLERİ =====

// Nickname ile kullanıcı getir
export const getUserByNickname = async (nickname) => {
  try {
    const usersRef = collection(db, 'users');
    const normalizedNickname = normalizeUsername(nickname);
    // Önce nickname ile arama yap
    let q = query(usersRef, where('nickname', '==', normalizedNickname));
    let querySnapshot = await getDocs(q);
    
    // Eğer bulunamazsa, displayName ile de arama yap
    if (querySnapshot.empty) {
      q = query(usersRef, where('displayName', '==', nickname));
      querySnapshot = await getDocs(q);
    }
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      const userData = { uid: doc.id, ...doc.data() };
      
      // Kullanıcının yorumlarını da getir
      try {
        const userReviews = await getUserReviews(doc.id);
        userData.reviews = userReviews;
      } catch (reviewError) {
        console.warn('Error loading user reviews:', reviewError);
        userData.reviews = [];
      }
      
      return userData;
    } else {
      throw new Error('Kullanıcı bulunamadı');
    }
  } catch (error) {
    console.error('Error getting user by nickname:', error);
    throw error;
  }
};

// Kullanıcı profilini güncelle
export const updateUserProfile = async (userId, profileData) => {
  try {
    const userRef = doc(db, 'users', userId);
    
    // Kullanıcı adını normalize et
    if (profileData.nickname) {
      profileData.nickname = normalizeUsername(profileData.nickname);
    }
    
    await updateDoc(userRef, {
      ...profileData,
      updatedAt: serverTimestamp()
    });
    return { id: userId, ...profileData };
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

export const normalizeUsername = (username) => {
  return username
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/_+/g, '_');
};

// Kullanıcı adı veya email ile kullanıcı bulma
export const findUserByUsernameOrEmail = async (input) => {
  try {
    const usersRef = collection(db, 'users');
    
    // @ işareti varsa email, yoksa kullanıcı adı olarak kontrol et
    if (input.includes('@')) {
      // Email ile arama
      const q = query(usersRef, where('email', '==', input));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() };
      }
    } else {
      // Kullanıcı adı ile arama (zaten küçük harfle kaydedildiği için normalize et)
      const normalizedInput = input.toLowerCase().trim();
      const q = query(usersRef, where('nickname', '==', normalizedInput));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() };
      }
    }
    
    return null; // Kullanıcı bulunamadı
  } catch (error) {
    console.error('Error finding user by username or email:', error);
    throw error;
  }
};

// Kullanıcı adı veya email ile giriş yapma
export const signInWithUsernameOrEmail = async (input, password) => {
  try {
    // Önce kullanıcıyı bul
    const userData = await findUserByUsernameOrEmail(input);
    
    if (!userData) {
      throw new Error('Kullanıcı bulunamadı');
    }
    
    // Email ile Firebase Authentication'da giriş yap
    const userCredential = await signInWithEmailAndPassword(auth, userData.email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Error signing in with username or email:', error);
    throw error;
  }
};

// ===== BÖLÜM SERVİSLERİ =====

// Üniversite bölümlerini getir
export const getUniversityDepartments = async (universityId) => {
  try {
    const departmentsRef = collection(db, 'departments');
    const q = query(
      departmentsRef, 
      where('universityId', '==', universityId)
      // orderBy kaldırıldı - client-side sıralama yapılacak
    );
    const querySnapshot = await getDocs(q);
    
    const departments = [];
    querySnapshot.forEach((doc) => {
      departments.push({ id: doc.id, ...doc.data() });
    });
    
    // Client-side sıralama
    departments.sort((a, b) => {
      const nameA = (a.name || '').toLowerCase();
      const nameB = (b.name || '').toLowerCase();
      return nameA.localeCompare(nameB, 'tr');
    });
    
    return departments;
  } catch (error) {
    console.error('Error getting university departments:', error);
    // Eğer index hatası varsa, boş array döndür
    if (error.code === 'failed-precondition' || error.message.includes('index')) {
      console.warn('Index error detected, returning empty array for departments');
      return [];
    }
    throw error;
  }
};

// Üniversite önlisans programlarını getir
export const getUniversityAssociatePrograms = async (universityId) => {
  try {
    const associateProgramsRef = collection(db, 'associatePrograms');
    const q = query(
      associateProgramsRef, 
      where('universityId', '==', universityId)
      // orderBy kaldırıldı - client-side sıralama yapılacak
    );
    const querySnapshot = await getDocs(q);
    
    const associatePrograms = [];
    querySnapshot.forEach((doc) => {
      associatePrograms.push({ id: doc.id, ...doc.data() });
    });
    
    // Client-side sıralama
    associatePrograms.sort((a, b) => {
      const nameA = (a.name || '').toLowerCase();
      const nameB = (b.name || '').toLowerCase();
      return nameA.localeCompare(nameB, 'tr');
    });
    
    return associatePrograms;
  } catch (error) {
    console.error('Error getting university associate programs:', error);
    // Eğer index hatası varsa, boş array döndür
    if (error.code === 'failed-precondition' || error.message.includes('index')) {
      console.warn('Index error detected, returning empty array for associate programs');
      return [];
    }
    throw error;
  }
};

// ID ile bölüm getir
export const getDepartmentById = async (id) => {
  try {
    const departmentRef = doc(db, 'departments', id);
    const departmentSnap = await getDoc(departmentRef);
    
    if (departmentSnap.exists()) {
      const departmentData = { id: departmentSnap.id, ...departmentSnap.data() };
      
      // Üniversite bilgisini de getir
      if (departmentData.universityId) {
        try {
          const universityRef = doc(db, 'universities', departmentData.universityId);
          const universitySnap = await getDoc(universityRef);
          if (universitySnap.exists()) {
            departmentData.university = { id: universitySnap.id, ...universitySnap.data() };
          }
        } catch (error) {
          console.error('Error getting university for department:', error);
        }
      }
      
      return departmentData;
    } else {
      throw new Error('Bölüm bulunamadı');
    }
  } catch (error) {
    console.error('Error getting department:', error);
    throw error;
  }
};

// ID ile önlisans programı getir
export const getAssociateProgramById = async (id) => {
  try {
    const programRef = doc(db, 'associatePrograms', id);
    const programSnap = await getDoc(programRef);
    
    if (programSnap.exists()) {
      const programData = { id: programSnap.id, ...programSnap.data() };
      
      // Üniversite bilgisini de getir
      if (programData.universityId) {
        try {
          const universityRef = doc(db, 'universities', programData.universityId);
          const universitySnap = await getDoc(universityRef);
          if (universitySnap.exists()) {
            programData.university = { id: universitySnap.id, ...universitySnap.data() };
          }
        } catch (error) {
          console.error('Error getting university for associate program:', error);
        }
      }
      
      return programData;
    } else {
      throw new Error('Önlisans programı bulunamadı');
    }
  } catch (error) {
    console.error('Error getting associate program:', error);
    throw error;
  }
};

// Bölüm yorumlarını getir
export const getDepartmentReviews = async (departmentId) => {
  try {
    const departmentReviewsRef = collection(db, 'departmentReviews');
    const q = query(
      departmentReviewsRef, 
      where('departmentId', '==', departmentId),
      where('status', '==', 'APPROVED')
    );
    const querySnapshot = await getDocs(q);
    
    const reviews = [];
    querySnapshot.forEach((doc) => {
      reviews.push({ id: doc.id, ...doc.data() });
    });
    
    // Manuel olarak tarihe göre sırala
    reviews.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() ? a.createdAt.toDate() : new Date(a.createdAt);
      const dateB = b.createdAt?.toDate?.() ? b.createdAt.toDate() : new Date(b.createdAt);
      return dateB - dateA;
    });
    
    return reviews;
  } catch (error) {
    console.error('Error getting department reviews:', error.code, error.message);
    throw error;
  }
};

// Bölüm yorumu oluştur
export const createDepartmentReview = async (reviewData) => {
  try {
    const reviewsRef = collection(db, 'departmentReviews');
    // Kullanıcı bilgilerini al
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Kullanıcı giriş yapmamış');
    }

    // Email doğrulama kontrolü
    if (!currentUser.emailVerified) {
      throw new Error('Yorum yapabilmek için e-posta adresinizi doğrulamanız gerekiyor. Lütfen e-posta kutunuzu kontrol edin.');
    }

    // Kullanıcı profili yoksa oluştur
    const userRef = doc(db, 'users', currentUser.uid);
    const userSnap = await getDoc(userRef);
    let userNickname = '';
    if (!userSnap.exists()) {
      // Google ile giriş yapan kullanıcılar için nickname oluşturma
      if (currentUser.providerData.some(provider => provider.providerId === 'google.com')) {
        // Google kullanıcıları için nickname oluşturma - kullanıcıdan istenecek
        userNickname = normalizeUsername(currentUser.displayName || currentUser.email.split('@')[0]);
      } else {
        // Email/şifre ile kayıt olan kullanıcılar için
        userNickname = normalizeUsername(currentUser.displayName || currentUser.email.split('@')[0]);
      }
      
      await setDoc(userRef, {
        email: currentUser.email,
        displayName: currentUser.displayName || '',
        nickname: userNickname,
        emailVerified: currentUser.emailVerified,
        loginMethod: currentUser.providerData.some(provider => provider.providerId === 'google.com') ? 'google' : 'email',
        createdAt: new Date(),
        updatedAt: new Date()
      });
    } else {
      const userData = userSnap.data();
      userNickname = normalizeUsername(userData.nickname || currentUser.displayName || currentUser.email.split('@')[0]);
      // Kullanıcı profili varsa emailVerified durumunu güncelle
      if (userData.emailVerified !== currentUser.emailVerified) {
        await updateDoc(userRef, {
          emailVerified: currentUser.emailVerified,
          updatedAt: new Date()
        });
      }
    }

    let departmentSlug = undefined;
    if (reviewData.departmentId) {
      try {
        const departmentRef = doc(db, 'departments', reviewData.departmentId);
        const departmentSnap = await getDoc(departmentRef);
        if (departmentSnap.exists()) {
          departmentSlug = departmentSnap.data().slug;
        }
      } catch (e) { /* ignore */ }
    }

    const reviewDoc = {
      ...reviewData,
      userId: currentUser.uid,
      userEmail: currentUser.email,
      userNickname,
      status: 'PENDING',
      createdAt: serverTimestamp(),
      ...(departmentSlug ? { departmentSlug } : {})
    };

    const docRef = await addDoc(reviewsRef, reviewDoc);
    
    return { 
      id: docRef.id, 
      ...reviewData,
      userId: currentUser.uid,
      userEmail: currentUser.email,
      status: 'PENDING'
    };
  } catch (error) {
    console.error('Error creating department review:', error);
    throw error;
  }
};

// Bölüm yorumu güncelle
export const updateDepartmentReview = async (reviewId, reviewData) => {
  try {
    const reviewRef = doc(db, 'departmentReviews', reviewId);
    await updateDoc(reviewRef, {
      ...reviewData,
      updatedAt: serverTimestamp()
    });
    return { id: reviewId, ...reviewData };
  } catch (error) {
    console.error('Error updating department review:', error);
    throw error;
  }
};



// Tüm onaylanmış yorumları getir (son yapılanlar)
export const getAllReviews = async (limitCount = 50) => {
  try {
    // Üniversite yorumlarını çek
    const reviewsRef = collection(db, 'reviews');
    const q1 = query(
      reviewsRef,
      where('status', '==', 'APPROVED')
    );
    const querySnapshot1 = await getDocs(q1);
    const reviews = [];
    for (const docSnap of querySnapshot1.docs) {
      const data = docSnap.data();
      let university = null;
      
      // Üniversite bilgisini getir
      if (data.universityId) {
        try {
          const uniRef = doc(db, 'universities', data.universityId);
          const uniSnap = await getDoc(uniRef);
          if (uniSnap.exists()) {
            university = { id: uniSnap.id, ...uniSnap.data() };
          }
        } catch (e) {
          console.error('Error fetching university data:', e);
        }
      }
      
      reviews.push({ 
        id: docSnap.id, 
        ...data, 
        type: 'university',
        university 
      });
    }

    // Bölüm yorumlarını çek
    const departmentReviewsRef = collection(db, 'departmentReviews');
    const q2 = query(
      departmentReviewsRef,
      where('status', '==', 'APPROVED')
    );
    const querySnapshot2 = await getDocs(q2);
    const departmentReviews = [];
    for (const docSnap of querySnapshot2.docs) {
      const data = docSnap.data();
      let department = null;
      let university = null;
      if (data.departmentId) {
        try {
          const deptRef = doc(db, 'departments', data.departmentId);
          const deptSnap = await getDoc(deptRef);
          if (deptSnap.exists()) {
            department = { id: deptSnap.id, ...deptSnap.data() };
            if (department.universityId) {
              const uniRef = doc(db, 'universities', department.universityId);
              const uniSnap = await getDoc(uniRef);
              if (uniSnap.exists()) {
                university = { id: uniSnap.id, ...uniSnap.data() };
              }
            }
          }
        } catch (e) { 
          console.error('Error fetching department data:', e);
        }
      }
      departmentReviews.push({ id: docSnap.id, ...data, type: 'department', department, university });
    }

    // Birleştir ve tarihe göre sırala
    const all = [...reviews, ...departmentReviews];
    all.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() ? a.createdAt.toDate() : new Date(a.createdAt);
      const dateB = b.createdAt?.toDate?.() ? b.createdAt.toDate() : new Date(b.createdAt);
      return dateB - dateA;
    });
    return all.slice(0, limitCount);
  } catch (error) {
    console.error('Error getting all reviews:', error);
    throw error;
  }
};

 

// ===== BLOG POST SERVİSLERİ =====

// Blog gönderisini güncelle
export const updateBlogPost = async (postId, postData) => {
  try {
    const postRef = doc(db, 'blogPosts', postId);
    await updateDoc(postRef, {
      ...postData,
      updatedAt: serverTimestamp()
    });
    return { id: postId, ...postData };
  } catch (error) {
    console.error('Error updating blog post:', error);
    throw error;
  }
};

// Blog gönderisini sil
export const deleteBlogPost = async (postId) => {
  try {
    const postRef = doc(db, 'blogPosts', postId);
    await deleteDoc(postRef);
    return { success: true };
  } catch (error) {
    console.error('Error deleting blog post:', error);
    throw error;
  }
}; 

// ===== ORTAK FORM SUBMISSION SERVİSİ =====

export const addFormSubmission = async (formData) => {
  try {
    const submissionsRef = collection(db, 'formSubmissions');
    const docRef = await addDoc(submissionsRef, {
      ...formData,
      status: 'PENDING', // Yeni formlar bekliyor statusu ile başlar
      createdAt: serverTimestamp()
    });
    return { id: docRef.id, ...formData };
  } catch (error) {
    console.error('Error adding form submission:', error);
    throw error;
  }
};

export const updateFormSubmissionStatus = async (submissionId, status) => {
  try {
    const submissionRef = doc(db, 'formSubmissions', submissionId);
    await updateDoc(submissionRef, {
      status: status,
      updatedAt: serverTimestamp()
    });
    return { id: submissionId, status };
  } catch (error) {
    console.error('Error updating form submission status:', error);
    throw error;
  }
};

export const getAllFormSubmissions = async () => {
  try {
    const submissionsRef = collection(db, 'formSubmissions');
    const q = query(submissionsRef);
    const querySnapshot = await getDocs(q);
    const forms = [];
    querySnapshot.forEach((doc) => {
      forms.push({ id: doc.id, ...doc.data() });
    });
    
    // Manuel olarak tarihe göre sırala
    forms.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() ? a.createdAt.toDate() : new Date(a.createdAt);
      const dateB = b.createdAt?.toDate?.() ? b.createdAt.toDate() : new Date(b.createdAt);
      return dateB - dateA;
    });
    
    return forms;
  } catch (error) {
    console.error('Error getting form submissions:', error);
    throw error;
  }
}; 

// Tüm kullanıcı sayısını getir
export const getUserCount = async () => {
  try {
    const usersRef = collection(db, 'users');
    const usersSnapshot = await getDocs(usersRef);
    return usersSnapshot.size;
  } catch (error) {
    console.error('Error getting user count:', error);
    return 0;
  }
}; 