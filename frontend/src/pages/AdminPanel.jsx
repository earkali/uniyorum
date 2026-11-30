import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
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
  serverTimestamp 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { getAllFormSubmissions, updateFormSubmissionStatus } from '../services/firestore';

// Admin Firebase fonksiyonları
const adminGetAllUniversities = async () => {
  try {
    if (import.meta.env.DEV) {
      console.log('Üniversiteler getiriliyor...');
    }
    const universitiesRef = collection(db, 'universities');
    const q = query(universitiesRef, orderBy('name'));
    const querySnapshot = await getDocs(q);
    
    const universities = [];
    querySnapshot.forEach((doc) => {
      universities.push({ id: doc.id, ...doc.data() });
    });
    
    if (import.meta.env.DEV) {
      console.log(`${universities.length} üniversite bulundu`);
    }
    return universities;
  } catch (error) {
    console.error('Error getting universities:', error);
    throw new Error(`Üniversiteler getirilemedi: ${error.message}`);
  }
};

const adminCreateUniversity = async (data) => {
  try {
    const universitiesRef = collection(db, 'universities');
    const docRef = await addDoc(universitiesRef, {
      ...data,
      createdAt: serverTimestamp()
    });
    return { id: docRef.id, ...data };
  } catch (error) {
    console.error('Error creating university:', error);
    throw error;
  }
};

const adminUpdateUniversity = async (id, data) => {
  try {
    const universityRef = doc(db, 'universities', id);
    
    // undefined değerleri filtrele
    const cleanData = {};
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null) {
        cleanData[key] = data[key];
      }
    });
    
    if (import.meta.env.DEV) {
      console.log('Temizlenmiş veri:', cleanData);
    }
    
    await updateDoc(universityRef, {
      ...cleanData,
      updatedAt: serverTimestamp()
    });
    return { id, ...cleanData };
  } catch (error) {
    console.error('Error updating university:', error);
    throw error;
  }
};

const adminDeleteUniversity = async (id) => {
  try {
    const universityRef = doc(db, 'universities', id);
    await deleteDoc(universityRef);
    return true;
  } catch (error) {
    console.error('Error deleting university:', error);
    throw error;
  }
};

const adminGetPendingReviews = async () => {
  try {
    if (import.meta.env.DEV) {
      console.log('Bekleyen yorumlar getiriliyor...');
    }
    
    // Üniversite yorumlarını getir
    const reviewsRef = collection(db, 'reviews');
    const reviewsQuery = query(
      reviewsRef, 
      where('status', '==', 'PENDING')
    );
    const reviewsSnapshot = await getDocs(reviewsQuery);
    
    // Bölüm yorumlarını getir
    const departmentReviewsRef = collection(db, 'departmentReviews');
    const departmentReviewsQuery = query(
      departmentReviewsRef, 
      where('status', '==', 'PENDING')
    );
    const departmentReviewsSnapshot = await getDocs(departmentReviewsQuery);
    
    const allReviews = [];
    
    // Üniversite yorumlarını işle
    for (const doc of reviewsSnapshot.docs) {
      const reviewData = { id: doc.id, ...doc.data(), type: 'university' };
      if (import.meta.env.DEV) {
        console.log('University review data:', reviewData);
      }
      
      // Kullanıcı bilgilerini al
      if (reviewData.userId) {
        try {
          if (import.meta.env.DEV) {
            console.log('Kullanıcı bilgileri alınıyor:', reviewData.userId);
          }
          const userRef = doc(db, 'users', reviewData.userId);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            if (import.meta.env.DEV) {
              console.log('Kullanıcı bulundu:', userData);
            }
            reviewData.user = userData;
          } else {
            if (import.meta.env.DEV) {
              console.log('Kullanıcı bulunamadı:', reviewData.userId);
            }
            // Kullanıcı yoksa, yorumdaki userEmail'i kullan
            if (reviewData.userEmail) {
              reviewData.user = {
                email: reviewData.userEmail,
                displayName: reviewData.userEmail.split('@')[0],
                nickname: reviewData.userEmail.split('@')[0]
              };
            }
          }
        } catch (error) {
          console.error('Error getting user data:', error);
          // Hata durumunda da userEmail'i kullan
          if (reviewData.userEmail) {
            reviewData.user = {
              email: reviewData.userEmail,
              displayName: reviewData.userEmail.split('@')[0],
              nickname: reviewData.userEmail.split('@')[0]
            };
          }
        }
      }
      
      allReviews.push(reviewData);
    }
    
    // Bölüm yorumlarını işle
    for (const doc of departmentReviewsSnapshot.docs) {
      const reviewData = { id: doc.id, ...doc.data(), type: 'department' };
      if (import.meta.env.DEV) {
        console.log('Department review data:', reviewData);
      }
      
      // Kullanıcı bilgilerini al
      if (reviewData.userId) {
        try {
          if (import.meta.env.DEV) {
            console.log('Kullanıcı bilgileri alınıyor:', reviewData.userId);
          }
          const userRef = doc(db, 'users', reviewData.userId);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            if (import.meta.env.DEV) {
              console.log('Kullanıcı bulundu:', userData);
            }
            reviewData.user = userData;
          } else {
            if (import.meta.env.DEV) {
              console.log('Kullanıcı bulunamadı:', reviewData.userId);
            }
            // Kullanıcı yoksa, yorumdaki userEmail'i kullan
            if (reviewData.userEmail) {
              reviewData.user = {
                email: reviewData.userEmail,
                displayName: reviewData.userEmail.split('@')[0],
                nickname: reviewData.userEmail.split('@')[0]
              };
            }
          }
        } catch (error) {
          console.error('Error getting user data:', error);
          // Hata durumunda da userEmail'i kullan
          if (reviewData.userEmail) {
            reviewData.user = {
              email: reviewData.userEmail,
              displayName: reviewData.userEmail.split('@')[0],
              nickname: reviewData.userEmail.split('@')[0]
            };
          }
        }
      }
      
      allReviews.push(reviewData);
    }
    
    if (import.meta.env.DEV) {
      console.log('Toplam bekleyen yorum:', allReviews.length);
      console.log('Üniversite yorumları:', allReviews.filter(r => r.type === 'university').length);
      console.log('Bölüm yorumları:', allReviews.filter(r => r.type === 'department').length);
    }
    
    // Client-side sorting
    allReviews.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
      return dateB - dateA;
    });
    
    return allReviews;
  } catch (error) {
    console.error('Error getting pending reviews:', error);
    throw error;
  }
};

const adminGetApprovedReviews = async () => {
  try {
    // Üniversite yorumlarını getir
    const reviewsRef = collection(db, 'reviews');
    const reviewsQuery = query(
      reviewsRef, 
      where('status', '==', 'APPROVED')
    );
    const reviewsSnapshot = await getDocs(reviewsQuery);
    
    // Bölüm yorumlarını getir
    const departmentReviewsRef = collection(db, 'departmentReviews');
    const departmentReviewsQuery = query(
      departmentReviewsRef, 
      where('status', '==', 'APPROVED')
    );
    const departmentReviewsSnapshot = await getDocs(departmentReviewsQuery);
    
    const allReviews = [];
    
    // Üniversite yorumlarını işle
    for (const doc of reviewsSnapshot.docs) {
      const reviewData = { id: doc.id, ...doc.data(), type: 'university' };
      
      // Kullanıcı bilgilerini al
      if (reviewData.userId) {
        try {
          const userRef = doc(db, 'users', reviewData.userId);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            reviewData.user = userData;
          } else {
            // Kullanıcı yoksa, yorumdaki userEmail'i kullan
            if (reviewData.userEmail) {
              reviewData.user = {
                email: reviewData.userEmail,
                displayName: reviewData.userEmail.split('@')[0],
                nickname: reviewData.userEmail.split('@')[0]
              };
            }
          }
        } catch (error) {
          console.error('Error getting user data:', error);
          // Hata durumunda da userEmail'i kullan
          if (reviewData.userEmail) {
            reviewData.user = {
              email: reviewData.userEmail,
              displayName: reviewData.userEmail.split('@')[0],
              nickname: reviewData.userEmail.split('@')[0]
            };
          }
        }
      }
      
      allReviews.push(reviewData);
    }
    
    // Bölüm yorumlarını işle
    for (const doc of departmentReviewsSnapshot.docs) {
      const reviewData = { id: doc.id, ...doc.data(), type: 'department' };
      
      // Kullanıcı bilgilerini al
      if (reviewData.userId) {
        try {
          const userRef = doc(db, 'users', reviewData.userId);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            reviewData.user = userData;
          } else {
            // Kullanıcı yoksa, yorumdaki userEmail'i kullan
            if (reviewData.userEmail) {
              reviewData.user = {
                email: reviewData.userEmail,
                displayName: reviewData.userEmail.split('@')[0],
                nickname: reviewData.userEmail.split('@')[0]
              };
            }
          }
        } catch (error) {
          console.error('Error getting user data:', error);
          // Hata durumunda da userEmail'i kullan
          if (reviewData.userEmail) {
            reviewData.user = {
              email: reviewData.userEmail,
              displayName: reviewData.userEmail.split('@')[0],
              nickname: reviewData.userEmail.split('@')[0]
            };
          }
        }
      }
      
      allReviews.push(reviewData);
    }
    
    // Client-side sorting
    allReviews.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
      return dateB - dateA;
    });
    
    return allReviews;
  } catch (error) {
    console.error('Error getting approved reviews:', error);
    throw error;
  }
};

const adminGetRejectedReviews = async () => {
  try {
    // Üniversite yorumlarını getir
    const reviewsRef = collection(db, 'reviews');
    const reviewsQuery = query(
      reviewsRef, 
      where('status', '==', 'REJECTED')
    );
    const reviewsSnapshot = await getDocs(reviewsQuery);
    
    // Bölüm yorumlarını getir
    const departmentReviewsRef = collection(db, 'departmentReviews');
    const departmentReviewsQuery = query(
      departmentReviewsRef, 
      where('status', '==', 'REJECTED')
    );
    const departmentReviewsSnapshot = await getDocs(departmentReviewsQuery);
    
    const allReviews = [];
    
    // Üniversite yorumlarını işle
    for (const doc of reviewsSnapshot.docs) {
      const reviewData = { id: doc.id, ...doc.data(), type: 'university' };
      
      // Kullanıcı bilgilerini al
      if (reviewData.userId) {
        try {
          const userRef = doc(db, 'users', reviewData.userId);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            reviewData.user = userData;
          } else {
            // Kullanıcı yoksa, yorumdaki userEmail'i kullan
            if (reviewData.userEmail) {
              reviewData.user = {
                email: reviewData.userEmail,
                displayName: reviewData.userEmail.split('@')[0],
                nickname: reviewData.userEmail.split('@')[0]
              };
            }
          }
        } catch (error) {
          console.error('Error getting user data:', error);
          // Hata durumunda da userEmail'i kullan
          if (reviewData.userEmail) {
            reviewData.user = {
              email: reviewData.userEmail,
              displayName: reviewData.userEmail.split('@')[0],
              nickname: reviewData.userEmail.split('@')[0]
            };
          }
        }
      }
      
      allReviews.push(reviewData);
    }
    
    // Bölüm yorumlarını işle
    for (const doc of departmentReviewsSnapshot.docs) {
      const reviewData = { id: doc.id, ...doc.data(), type: 'department' };
      
      // Kullanıcı bilgilerini al
      if (reviewData.userId) {
        try {
          const userRef = doc(db, 'users', reviewData.userId);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            reviewData.user = userData;
          } else {
            // Kullanıcı yoksa, yorumdaki userEmail'i kullan
            if (reviewData.userEmail) {
              reviewData.user = {
                email: reviewData.userEmail,
                displayName: reviewData.userEmail.split('@')[0],
                nickname: reviewData.userEmail.split('@')[0]
              };
            }
          }
        } catch (error) {
          console.error('Error getting user data:', error);
          // Hata durumunda da userEmail'i kullan
          if (reviewData.userEmail) {
            reviewData.user = {
              email: reviewData.userEmail,
              displayName: reviewData.userEmail.split('@')[0],
              nickname: reviewData.userEmail.split('@')[0]
            };
          }
        }
      }
      
      allReviews.push(reviewData);
    }
    
    // Client-side sorting
    allReviews.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
      return dateB - dateA;
    });
    
    return allReviews;
  } catch (error) {
    console.error('Error getting rejected reviews:', error);
    throw error;
  }
};

const adminGetAllReviews = async () => {
  try {
    const reviewsRef = collection(db, 'reviews');
    const querySnapshot = await getDocs(reviewsRef);
    
    const reviews = [];
    querySnapshot.forEach((doc) => {
      reviews.push({ id: doc.id, ...doc.data() });
    });
    
    // Client-side sorting
    reviews.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
      return dateB - dateA;
    });
    
    return reviews;
  } catch (error) {
    console.error('Error getting all reviews:', error);
    throw error;
  }
};

const adminApproveReview = async (id, type = 'university') => {
  try {
    const collectionName = type === 'department' ? 'departmentReviews' : 'reviews';
    const reviewRef = doc(db, collectionName, id);
    await updateDoc(reviewRef, {
      status: 'APPROVED',
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error('Error approving review:', error);
    throw error;
  }
};

const adminRejectReview = async (id, reason, type = 'university') => {
  try {
    const collectionName = type === 'department' ? 'departmentReviews' : 'reviews';
    const reviewRef = doc(db, collectionName, id);
    await updateDoc(reviewRef, {
      status: 'REJECTED',
      rejectionReason: reason || 'Reddedilmiştir',
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error('Error rejecting review:', error);
    throw error;
  }
};

const adminDeleteReview = async (id, type = 'university') => {
  try {
    const collectionName = type === 'department' ? 'departmentReviews' : 'reviews';
    const reviewRef = doc(db, collectionName, id);
    await deleteDoc(reviewRef);
    return true;
  } catch (error) {
    console.error('Error deleting review:', error);
    throw error;
  }
};

const AdminPanel = () => {
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const [universities, setUniversities] = useState([]);
  const [pendingReviews, setPendingReviews] = useState([]);
  const [approvedReviews, setApprovedReviews] = useState([]);
  const [rejectedReviews, setRejectedReviews] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending-reviews');
  const [error, setError] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectingReviewId, setRejectingReviewId] = useState(null);
  const [deletingReviewId, setDeletingReviewId] = useState(null);
  const [deletingUniversityId, setDeletingUniversityId] = useState(null);
  const [formSubmissions, setFormSubmissions] = useState([]);
  const [selectedForm, setSelectedForm] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [updatingFormStatus, setUpdatingFormStatus] = useState(false);
  const [activeProgramType, setActiveProgramType] = useState('lisans');
  const [associatePrograms, setAssociatePrograms] = useState([]);
  const [departments, setDepartments] = useState([]); // departments state added

  // Form states
  const [universityForm, setUniversityForm] = useState({ name: '', location: '', website: '' });
  const [editingUniversity, setEditingUniversity] = useState(null);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [selectedLogoFile, setSelectedLogoFile] = useState(null);
  const [expandedUniversity, setExpandedUniversity] = useState(null);
  const [expandedDepartment, setExpandedDepartment] = useState(null);

  // Ön lisans programlarını çek
  const fetchAssociatePrograms = async () => {
    try {
      const ref = collection(db, 'associatePrograms');
      const q = query(ref, orderBy('name'));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAssociatePrograms(list);
    } catch (err) {
      console.error('Ön lisans programları çekilemedi:', err);
      setAssociatePrograms([]);
    }
  };

  useEffect(() => {
    if (!currentUser || !userProfile || userProfile.role !== 'admin') return;
    fetchData();
    fetchAssociatePrograms();
  }, [currentUser, userProfile, navigate]);

  const fetchData = async () => {
    try {
      if (import.meta.env.DEV) {
        console.log('Veri yükleniyor...');
      }
      
      const [uniData, pendingData, approvedData, rejectedData, allReviewsData, formsData, deptData] = await Promise.all([
        adminGetAllUniversities(),
        adminGetPendingReviews(),
        adminGetApprovedReviews(),
        adminGetRejectedReviews(),
        adminGetAllReviews(),
        getAllFormSubmissions(),
        getDocs(collection(db, 'departments')).then(snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
      ]);
      
      if (import.meta.env.DEV) {
        console.log('Veriler başarıyla yüklendi:', {
          universities: uniData.length,
          pendingReviews: pendingData.length,
          approvedReviews: approvedData.length,
          rejectedReviews: rejectedData.length,
          allReviews: allReviewsData.length,
          formSubmissions: formsData.length,
          departments: deptData.length
        });
      }
      
      setUniversities(uniData);
      setPendingReviews(pendingData);
      setApprovedReviews(approvedData);
      setRejectedReviews(rejectedData);
      setAllReviews(allReviewsData);
      setFormSubmissions(formsData);
      setDepartments(deptData);
      setError(''); // Hata mesajını temizle
    } catch (err) {
      console.error('Veri yükleme hatası:', err);
      setError(`Veri yüklenemedi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Yorum onaylama
  const handleApproveReview = async (reviewId, type = 'university') => {
    try {
      await adminApproveReview(reviewId, type);
      await fetchData(); // Verileri yeniden yükle
    } catch (err) {
      setError('Yorum onaylanamadı');
    }
  };

  // Yorum reddetme
  const handleRejectReview = async (reviewId, type = 'university') => {
    try {
      await adminRejectReview(reviewId, rejectionReason, type);
      setRejectionReason('');
      setRejectingReviewId(null);
      await fetchData(); // Verileri yeniden yükle
    } catch (err) {
      setError('Yorum reddedilemedi');
    }
  };

  // Üniversite işlemleri
  const handleCreateUniversity = async (e) => {
    e.preventDefault();
    try {
      // Logo dosyası seçildiyse dosya adını ekle
      let logoUrl = '';
      if (selectedLogoFile) {
        logoUrl = selectedLogoFile.name;
      }
      
      const universityData = {
        ...universityForm,
        logo: logoUrl
      };
      
      const newUni = await adminCreateUniversity(universityData);
      setUniversities([...universities, newUni]);
      setUniversityForm({ name: '', location: '', website: '' });
      setSelectedLogoFile(null);
    } catch (err) {
      setError('Üniversite eklenemedi');
    }
  };

  const handleUpdateUniversity = async (e) => {
    e.preventDefault();
    try {
      if (import.meta.env.DEV) {
        console.log('Üniversite güncelleme başladı');
        console.log('Current user:', currentUser);
        console.log('User profile:', userProfile);
      }
      
      // Admin kontrolü
      if (!currentUser || userProfile?.role !== 'admin') {
        if (import.meta.env.DEV) {
          console.error('Admin yetkisi yok:', { currentUser: !!currentUser, role: userProfile?.role });
        }
        setError('Bu işlem için admin yetkisi gereklidir');
        return;
      }
      
      if (import.meta.env.DEV) {
        console.log('Admin yetkisi onaylandı');
      }
      let logoUrl = editingUniversity.logo; // Mevcut logo URL'sini koru
      
      // Eğer yeni logo seçildiyse dosya adını kullan
      if (selectedLogoFile) {
        if (import.meta.env.DEV) {
          console.log('Logo dosyası seçildi, dosya adı kullanılıyor');
        }
        setUploadingLogo(true);
        try {
          // Sadece dosya adını kullan (Firebase Storage'a yükleme yapmıyoruz)
          logoUrl = selectedLogoFile.name;
          
          if (import.meta.env.DEV) {
            console.log('Logo dosya adı:', logoUrl);
          }
        } catch (error) {
          console.error('Logo işleme hatası:', error);
          setError('Logo işlenemedi: ' + error.message);
          setUploadingLogo(false);
          return;
        }
        setUploadingLogo(false);
      } else {
        if (import.meta.env.DEV) {
          console.log('Yeni logo seçilmedi, mevcut logo kullanılacak');
        }
      }
      
      if (import.meta.env.DEV) {
        console.log('Firestore güncelleme başlıyor');
      }
      
      // undefined değerleri temizle
      const updateData = {
        name: universityForm.name || '',
        location: universityForm.location || '',
        website: universityForm.website || '',
        logo: logoUrl,
        description: '' // Description generation removed
      };
      
      if (import.meta.env.DEV) {
        console.log('Güncellenecek veri:', updateData);
      }
      
      const updatedUni = await adminUpdateUniversity(editingUniversity.id, updateData);
      
      if (import.meta.env.DEV) {
        console.log('Firestore güncelleme başarılı:', updatedUni);
      }
      
      setUniversities(universities.map(u => u.id === editingUniversity.id ? updatedUni : u));
      setEditingUniversity(null);
      setExpandedUniversity(null);
      setUniversityForm({ name: '', location: '', website: '' });
      setSelectedLogoFile(null);
    } catch (err) {
      console.error('Üniversite güncelleme hatası:', err);
      console.error('Hata detayı:', err.code, err.message);
      setError('Üniversite güncellenemedi: ' + err.message);
    }
  };

  const handleDeleteUniversity = async (id) => {
      try {
        await adminDeleteUniversity(id);
      setDeletingUniversityId(null);
        setUniversities(universities.filter(u => u.id !== id));
      } catch (err) {
        setError('Üniversite silinemedi');
    }
  };

  // Bölüm işlemleri
  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    try {
      const newDept = await adminCreateDepartment(departmentForm);
      await fetchData(); // Verileri yeniden yükle
      setDepartmentForm({ name: '', universityId: '' });
    } catch (err) {
      setError('Bölüm eklenemedi');
    }
  };

  const handleUpdateDepartment = async (e) => {
    e.preventDefault();
    try {
      const updatedDept = await adminUpdateDepartment(editingDepartment.id, departmentForm);
      await fetchData(); // Verileri yeniden yükle
      setEditingDepartment(null);
      setExpandedDepartment(null);
      setDepartmentForm({ name: '', universityId: '' });
    } catch (err) {
      setError('Bölüm güncellenemedi');
    }
  };

  const handleDeleteDepartment = async (id) => {
      try {
        await adminDeleteDepartment(id);
      setDeletingDepartmentId(null);
        await fetchData(); // Verileri yeniden yükle
      } catch (err) {
        setError('Bölüm silinemedi');
    }
  };



  // Yorum silme
  const handleDeleteReview = async (reviewId, type = 'university') => {
      try {
        await adminDeleteReview(reviewId, type);
      setDeletingReviewId(null);
        await fetchData(); // Verileri yeniden yükle
      } catch (err) {
        setError('Yorum silinemedi');
    }
  };

  // Form status güncelleme
  const handleUpdateFormStatus = async (submissionId, newStatus) => {
    try {
      if (import.meta.env.DEV) {
        console.log('Form status güncelleniyor:', submissionId, newStatus);
      }
      setUpdatingFormStatus(true);
      await updateFormSubmissionStatus(submissionId, newStatus);
      
      if (import.meta.env.DEV) {
        console.log('Form status başarıyla güncellendi');
      }
      
      // Local state'i güncelle
      setFormSubmissions(prev => 
        prev.map(form => 
          form.id === submissionId 
            ? { ...form, status: newStatus }
            : form
        )
      );
      
      // Modal'daki form'u da güncelle
      if (selectedForm && selectedForm.id === submissionId) {
        setSelectedForm(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error('Form status güncelleme hatası:', err);
      console.error('Hata detayı:', err.code, err.message);
      setError(`Form durumu güncellenemedi: ${err.message}`);
    } finally {
      setUpdatingFormStatus(false);
    }
  };

  // Form detaylarını gösteren modal
  const renderFormModal = () => {
    if (!selectedForm) return null;
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Form Detayları</h3>
            <button
              onClick={() => {
                setShowFormModal(false);
                setSelectedForm(null);
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <strong>Durum:</strong> 
                <span className={`ml-2 px-2 py-1 rounded text-sm font-medium ${
                  selectedForm.status === 'PENDING' 
                    ? 'bg-yellow-100 text-yellow-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {selectedForm.status === 'PENDING' ? 'Bekliyor' : 'Çözüldü'}
                </span>
              </div>
              {selectedForm.status === 'PENDING' && (
                <button
                  onClick={() => handleUpdateFormStatus(selectedForm.id, 'RESOLVED')}
                  disabled={updatingFormStatus}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition"
                >
                  {updatingFormStatus ? 'Güncelleniyor...' : 'Çözüldü'}
                </button>
              )}
            </div>
            
            <div>
              <strong>Tür:</strong> {selectedForm.type}
            </div>
            <div>
              <strong>Ad:</strong> {selectedForm.name}
            </div>
            <div>
              <strong>E-posta:</strong> {selectedForm.email}
            </div>
            {selectedForm.subject && (
              <div>
                <strong>Konu:</strong> {selectedForm.subject}
              </div>
            )}
            {selectedForm.feedbackType && (
              <div>
                <strong>Geri Bildirim Türü:</strong> {selectedForm.feedbackType}
              </div>
            )}
            {selectedForm.bugType && (
              <div>
                <strong>Hata Türü:</strong> {selectedForm.bugType}
              </div>
            )}
            {selectedForm.severity && (
              <div>
                <strong>Önem Derecesi:</strong> {selectedForm.severity}
              </div>
            )}
            {selectedForm.page && (
              <div>
                <strong>Sayfa:</strong> {selectedForm.page}
              </div>
            )}
            {selectedForm.description && (
              <div>
                <strong>Açıklama:</strong>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg whitespace-pre-wrap">
                  {selectedForm.description}
                </div>
              </div>
            )}
            {selectedForm.message && (
              <div>
                <strong>Mesaj:</strong>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg whitespace-pre-wrap">
                  {selectedForm.message}
                </div>
              </div>
            )}
            {selectedForm.steps && (
              <div>
                <strong>Adımlar:</strong>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg whitespace-pre-wrap">
                  {selectedForm.steps}
                </div>
              </div>
            )}
            {selectedForm.expected && (
              <div>
                <strong>Beklenen:</strong>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg whitespace-pre-wrap">
                  {selectedForm.expected}
                </div>
              </div>
            )}
            {selectedForm.actual && (
              <div>
                <strong>Gerçekleşen:</strong>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg whitespace-pre-wrap">
                  {selectedForm.actual}
                </div>
              </div>
            )}
            {selectedForm.browser && (
              <div>
                <strong>Tarayıcı:</strong> {selectedForm.browser}
              </div>
            )}
            {selectedForm.device && (
              <div>
                <strong>Cihaz:</strong> {selectedForm.device}
              </div>
            )}
            <div>
              <strong>Tarih:</strong> {selectedForm.createdAt && selectedForm.createdAt.toDate ? selectedForm.createdAt.toDate().toLocaleString('tr-TR') : '-'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) return <div className="text-center p-8">Yükleniyor...</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Admin Paneli</h1>
      
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

      {/* Tab Navigation */}
      <div className="flex border-b mb-6">
        <button
          className={`px-4 py-2 ${activeTab === 'pending-reviews' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('pending-reviews')}
        >
          Bekleyen Yorumlar ({pendingReviews.length})
        </button>
        <button
          className={`px-4 py-2 ${activeTab === 'approved-reviews' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('approved-reviews')}
        >
          Onaylanmış Yorumlar ({approvedReviews.length})
        </button>
        <button
          className={`px-4 py-2 ${activeTab === 'rejected-reviews' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('rejected-reviews')}
        >
          Reddedilmiş Yorumlar ({rejectedReviews.length})
        </button>
        <button
          className={`px-4 py-2 ${activeTab === 'universities' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('universities')}
        >
          Üniversiteler
        </button>
        <button
          className={`px-4 py-2 ${activeTab === 'forms' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('forms')}
        >
          Gelen Formlar ({formSubmissions.length})
        </button>
      </div>

      {/* Bekleyen Yorumlar Tab */}
      {activeTab === 'pending-reviews' && (
        <div>
          <h2 className="text-2xl font-semibold mb-4">Bekleyen Yorumlar</h2>
          
          {pendingReviews.length === 0 ? (
            <div className="text-center p-8 text-gray-500">
              Bekleyen yorum bulunmuyor.
            </div>
          ) : (
            <div className="grid gap-4">
              {pendingReviews.map(review => (
                <div key={review.id} className="border rounded p-4 bg-yellow-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                          <p className="font-semibold">
                            {review.user?.nickname || review.user?.displayName || review.user?.email?.split('@')[0] || review.userId || 'Anonim'}
                          </p>
                          <span className="text-sm text-gray-500">
                            ({review.user?.nickname || review.user?.displayName || review.user?.email?.split('@')[0] || review.userId || '-'})
                          </span>
                      </div>
                      <p className="text-gray-700 mb-2">{review.content}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="text-yellow-500">{'★'.repeat(review.rating)}</span>
                        {review.university && <span>Üniversite: {review.university.name}</span>}
                        {review.department && <span>Bölüm: {review.department.name}</span>}
                          <span>Tarih: {review.createdAt?.toDate?.() ? review.createdAt.toDate().toLocaleDateString('tr-TR') : 'Tarih bilgisi yok'}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleApproveReview(review.id, review.type)}
                        className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                      >
                        Onayla
                      </button>
                      <button
                        onClick={() => setRejectingReviewId(review.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                      >
                        Reddet
                      </button>
                    </div>
                  </div>
                  
                  {/* Red sebebi girişi */}
                  {rejectingReviewId === review.id && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                      <textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Red sebebini yazın (boş bırakırsanız 'Reddedilmiştir' yazacak)..."
                        className="w-full p-2 border rounded mb-2"
                        rows="3"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleRejectReview(review.id, review.type)}
                          className="bg-red-600 text-white px-3 py-1 rounded text-sm"
                        >
                          Reddet
                        </button>
                        <button
                          onClick={() => {
                            setRejectingReviewId(null);
                            setRejectionReason('');
                          }}
                          className="bg-gray-500 text-white px-3 py-1 rounded text-sm"
                        >
                          İptal
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Onaylanmış Yorumlar Tab */}
      {activeTab === 'approved-reviews' && (
        <div>
          <h2 className="text-2xl font-semibold mb-4">Onaylanmış Yorumlar</h2>
          
          {approvedReviews.length === 0 ? (
            <div className="text-center p-8 text-gray-500">
              Onaylanmış yorum bulunmuyor.
            </div>
          ) : (
            <div className="grid gap-4">
              {approvedReviews.map(review => (
                <div key={review.id} className="border rounded p-4 bg-green-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-semibold">
                          {review.user?.nickname || review.user?.displayName || review.user?.email?.split('@')[0] || 'Anonim'}
                        </p>
                        <span className="text-sm text-gray-500">({review.user?.nickname || review.user?.displayName || review.user?.email?.split('@')[0] || '-'})</span>
                        <span className="bg-green-200 text-green-800 px-2 py-1 rounded text-xs">
                          Onaylandı
                        </span>
                      </div>
                      <p className="text-gray-700 mb-2">{review.content}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="text-yellow-500">{'★'.repeat(review.rating)}</span>
                        {review.university && <span>Üniversite: {review.university.name}</span>}
                        {review.department && <span>Bölüm: {review.department.name}</span>}
                        <span>Tarih: {review.createdAt?.toDate?.() ? review.createdAt.toDate().toLocaleDateString('tr-TR') : 'Tarih bilgisi yok'}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteReview(review.id, review.type)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reddedilmiş Yorumlar Tab */}
      {activeTab === 'rejected-reviews' && (
        <div>
          <h2 className="text-2xl font-semibold mb-4">Reddedilmiş Yorumlar</h2>
          
          {rejectedReviews.length === 0 ? (
            <div className="text-center p-8 text-gray-500">
              Reddedilmiş yorum bulunmuyor.
            </div>
          ) : (
            <div className="grid gap-4">
              {rejectedReviews.map(review => (
                <div key={review.id} className="border rounded p-4 bg-red-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-semibold">
                          {review.user?.nickname || review.user?.displayName || review.user?.email?.split('@')[0] || 'Anonim'}
                        </p>
                        <span className="text-sm text-gray-500">({review.user?.nickname || review.user?.displayName || review.user?.email?.split('@')[0] || '-'})</span>
                        <span className="bg-red-200 text-red-800 px-2 py-1 rounded text-xs">
                          Reddedildi
                        </span>
                      </div>
                      <p className="text-gray-700 mb-2">{review.content}</p>
                      {review.rejectionReason && (
                        <p className="text-red-600 text-sm mb-2">
                          <strong>Red Sebebi:</strong> {review.rejectionReason}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="text-yellow-500">{'★'.repeat(review.rating)}</span>
                        {review.university && <span>Üniversite: {review.university.name}</span>}
                        {review.department && <span>Bölüm: {review.department.name}</span>}
                        <span>Tarih: {review.createdAt?.toDate?.() ? review.createdAt.toDate().toLocaleDateString('tr-TR') : 'Tarih bilgisi yok'}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteReview(review.id, review.type)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Üniversiteler Tab */}
      {activeTab === 'universities' && (
        <div>
          <h2 className="text-2xl font-semibold mb-4">Üniversite Yönetimi</h2>
          
          {/* Yeni Üniversite Ekleme Formu */}
          <form onSubmit={handleCreateUniversity} className="mb-6 p-4 border rounded">
            <h3 className="text-lg font-semibold mb-3">Yeni Üniversite Ekle</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Üniversite Adı"
                value={universityForm.name}
                onChange={(e) => setUniversityForm({...universityForm, name: e.target.value})}
                className="border rounded p-2"
                required
              />
              <input
                type="text"
                placeholder="Şehir"
                value={universityForm.location}
                onChange={(e) => setUniversityForm({...universityForm, location: e.target.value})}
                className="border rounded p-2"
              />
              <input
                type="url"
                placeholder="Website"
                value={universityForm.website}
                onChange={(e) => setUniversityForm({...universityForm, website: e.target.value})}
                className="border rounded p-2"
              />
            </div>
            <div className="mt-3">
              <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                Ekle
              </button>
            </div>
          </form>

          {/* Üniversite Listesi */}
          <div className="grid gap-4">
            {universities.map(university => (
              <div key={university.id} className="border rounded p-4">
                {/* Normal Görünüm */}
                {expandedUniversity !== university.id && (
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      {/* Üniversite Logosu */}
                      {university.logo ? (
                        <img 
                          src={university.logo} 
                          alt={`${university.name} logo`}
                          className="h-12 w-12 object-contain border rounded bg-gray-50"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="h-12 w-12 bg-gray-200 rounded flex items-center justify-center text-gray-500 text-xs">
                          {university.name?.charAt(0) || '?'}
                        </div>
                      )}
                      
                  <div>
                    <h3 className="font-semibold">{university.name}</h3>
                    <p className="text-gray-600">Şehir: {university.location}</p>
                    {university.website && <p className="text-blue-600">{university.website}</p>}
                    <p className="text-sm text-gray-500">
                      {/* departments.filter(d => d.universityId === university.id).length */}
                      Bölüm yok
                    </p>
                      </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                          setExpandedUniversity(university.id);
                        setEditingUniversity(university);
                        setUniversityForm({
                          name: university.name,
                          location: university.location,
                          website: university.website
                        });
                      }}
                      className="bg-yellow-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Düzenle
                    </button>
                    <button
                        onClick={() => setDeletingUniversityId(university.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Sil
                    </button>
                  </div>
                </div>
                )}

                {/* Düzenleme Görünümü */}
                {expandedUniversity === university.id && (
                  <div>
                    <form onSubmit={handleUpdateUniversity} className="space-y-4">
                      <div className="flex items-center gap-3 mb-4">
                        {/* Üniversite Logosu */}
                        {university.logo ? (
                          <img 
                            src={university.logo} 
                            alt={`${university.name} logo`}
                            className="h-12 w-12 object-contain border rounded bg-gray-50"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="h-12 w-12 bg-gray-200 rounded flex items-center justify-center text-gray-500 text-xs">
                            {university.name?.charAt(0) || '?'}
                          </div>
                        )}
                        
                        <h3 className="font-semibold">Üniversite Düzenle</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input
                          type="text"
                          placeholder="Üniversite Adı"
                          value={universityForm.name}
                          onChange={(e) => setUniversityForm({...universityForm, name: e.target.value})}
                          className="border rounded p-2"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Şehir"
                          value={universityForm.location}
                          onChange={(e) => setUniversityForm({...universityForm, location: e.target.value})}
                          className="border rounded p-2"
                        />
                        <input
                          type="url"
                          placeholder="Website"
                          value={universityForm.website}
                          onChange={(e) => setUniversityForm({...universityForm, website: e.target.value})}
                          className="border rounded p-2"
                        />
                      </div>

                      {/* Logo Yükleme Alanı */}
                      <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg">
                        <h4 className="text-md font-semibold mb-3">Üniversite Logosu</h4>
                        
                        {/* Mevcut Logo Gösterimi */}
                        {university.logo && (
                          <div className="mb-3">
                            <img 
                              src={university.logo} 
                              alt="Mevcut logo" 
                              className="h-16 w-16 object-contain border rounded"
                            />
                          </div>
                        )}
                        
                        {/* Logo Yükleme */}
                        <div className="flex items-center gap-4">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                // Dosya boyutu kontrolü (5MB)
                                if (file.size > 5 * 1024 * 1024) {
                                  setError('Dosya boyutu 5MB\'dan büyük olamaz');
                                  e.target.value = '';
                                  return;
                                }
                                
                                // Dosya tipi kontrolü
                                if (!file.type.startsWith('image/')) {
                                  setError('Sadece resim dosyaları kabul edilir');
                                  e.target.value = '';
                                  return;
                                }
                                
                                setSelectedLogoFile(file);
                                if (import.meta.env.DEV) {
                                  console.log('Logo seçildi:', file.name, 'Boyut:', file.size, 'Tip:', file.type);
                                }
                              }
                            }}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                          />
                          {selectedLogoFile && (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-green-600">✓ {selectedLogoFile.name}</span>
                              <button
                                type="button"
                                onClick={() => setSelectedLogoFile(null)}
                                className="text-red-500 hover:text-red-700"
                              >
                                ✕
                              </button>
                            </div>
                          )}
                        </div>
                        
                        <p className="text-xs text-gray-500 mt-2">
                          Desteklenen formatlar: JPG, PNG, GIF. Maksimum boyut: 5MB
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button 
                          type="submit" 
                          className={`px-4 py-2 rounded text-white ${
                            uploadingLogo ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'
                          }`}
                          disabled={uploadingLogo}
                          onClick={() => setError('')} // Hata mesajını temizle
                        >
                          {uploadingLogo ? 'Logo Yükleniyor...' : 'Güncelle'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedUniversity(null);
                            setEditingUniversity(null);
                            setUniversityForm({ name: '', location: '', website: '' });
                            setSelectedLogoFile(null);
                          }}
                          className="bg-gray-500 text-white px-4 py-2 rounded"
                        >
                          İptal
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gelen Formlar Tab */}
      {activeTab === 'forms' && (
        <div className="my-8">
          <h2 className="text-2xl font-bold mb-4">Gelen Formlar</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-xl shadow border">
              <thead>
                <tr>
                  <th className="px-4 py-2 border-b">Durum</th>
                  <th className="px-4 py-2 border-b">Tür</th>
                  <th className="px-4 py-2 border-b">Ad</th>
                  <th className="px-4 py-2 border-b">E-posta</th>
                  <th className="px-4 py-2 border-b">Konu</th>
                  <th className="px-4 py-2 border-b">Mesaj</th>
                  <th className="px-4 py-2 border-b">Tarih</th>
                  <th className="px-4 py-2 border-b">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {formSubmissions.map(form => (
                  <tr key={form.id} className="border-b hover:bg-blue-50">
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        form.status === 'PENDING' 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {form.status === 'PENDING' ? 'Bekliyor' : 'Çözüldü'}
                      </span>
                    </td>
                    <td className="px-4 py-2 font-semibold">{form.type}</td>
                    <td className="px-4 py-2">{form.name}</td>
                    <td className="px-4 py-2">{form.email}</td>
                    <td className="px-4 py-2">{form.subject || form.feedbackType || form.bugType || '-'}</td>
                    <td className="px-4 py-2 max-w-xs">
                      <div className="truncate" title={form.message || form.description || '-'}>
                        {form.message || form.description || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-xs">{form.createdAt && form.createdAt.toDate ? form.createdAt.toDate().toLocaleString('tr-TR') : '-'}</td>
                    <td className="px-4 py-2">
                      <button
                        onClick={() => {
                          setSelectedForm(form);
                          setShowFormModal(true);
                        }}
                        className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition"
                      >
                        Detay
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {formSubmissions.length === 0 && <div className="text-gray-500 p-4">Henüz form gönderimi yok.</div>}
          </div>
        </div>
      )}
      {showFormModal && renderFormModal()}


      {/* Yorum Silme Modal */}
      {deletingReviewId && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg max-w-sm w-full">
            <h3 className="text-lg font-semibold mb-4">Yorumu Sil</h3>
            <p className="mb-4">Bu yorumu silmek istediğinizden emin misiniz?</p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeletingReviewId(null)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                Hayır
              </button>
              <button
                onClick={() => handleDeleteReview(deletingReviewId)}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                Evet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Üniversite Silme Modal */}
      {deletingUniversityId && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg max-w-sm w-full">
            <h3 className="text-lg font-semibold mb-4">Üniversiteyi Sil</h3>
            <p className="mb-4">Bu üniversiteyi silmek istediğinizden emin misiniz?</p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeletingUniversityId(null)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                Hayır
              </button>
              <button
                onClick={() => handleDeleteUniversity(deletingUniversityId)}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                Evet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bölüm Silme Modal */}
      {/* Bölümlerle ilgili hiçbir kod kalmayacak */}
    </div>
  );
};

export default AdminPanel; 