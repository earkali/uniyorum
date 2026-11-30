import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet';

const FAQ = () => {
  const [openFaq, setOpenFaq] = useState(null);

  // SEO için meta etiketleri
  useEffect(() => {
    // Sayfa başlığını güncelle
    document.title = 'Sık Sorulan Sorular (SSS) - ÜniYorum | Üniversite Yorumları';
    
    // Meta description ekle
    const metaDescription = document.createElement('meta');
    metaDescription.name = 'description';
    metaDescription.content = 'ÜniYorum platformu hakkında sık sorulan sorular. Üniversite yorumları, hesap oluşturma, yorum yapma ve platform kullanımı hakkında detaylı bilgiler.';
    document.head.appendChild(metaDescription);

    // Meta keywords ekle
    const metaKeywords = document.createElement('meta');
    metaKeywords.name = 'keywords';
    metaKeywords.content = 'üniversite yorumları, sık sorulan sorular, SSS, üniversite platformu, öğrenci deneyimleri, üniversite seçimi';
    document.head.appendChild(metaKeywords);

    // Canonical URL ekle
    const canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    canonicalLink.href = 'https://uniyorum.org/faq';
    document.head.appendChild(canonicalLink);

    return () => {
      // Cleanup
      document.head.removeChild(metaDescription);
      document.head.removeChild(metaKeywords);
      document.head.removeChild(canonicalLink);
    };
  }, []);

  // Structured Data için FAQ JSON-LD
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "ÜniYorum platformu nedir?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Uniyorum, üniversite öğrencilerinin ve mezunlarının deneyimlerini paylaşabilecekleri, üniversite ve bölüm hakkında yorum yapabilecekleri bir sosyal platformdur."
        }
      },
      {
        "@type": "Question",
        "name": "Platformda nasıl yorum yapabilirim?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yorum yapabilmek için önce hesap oluşturmanız ve e-posta adresinizi doğrulamanız gerekiyor. Giriş yaptıktan sonra istediğiniz üniversite veya bölüm sayfasına giderek yorum formunu doldurabilirsiniz."
        }
      },
      {
        "@type": "Question",
        "name": "Üniversite yorumları güvenilir mi?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Evet, tüm yorumlar gerçek öğrenci deneyimlerine dayanmaktadır. Yorumlar admin onayından geçer ve spam içerikler filtrelenir."
        }
      }
    ]
  };

  const faqs = [
    {
      id: 1,
      question: "Uniyorum platformu nedir?",
      answer: "Uniyorum, üniversite öğrencilerinin ve mezunlarının deneyimlerini paylaşabilecekleri, üniversite ve bölüm hakkında yorum yapabilecekleri bir sosyal platformdur. Bu platform sayesinde üniversite tercihi yapacak öğrenciler gerçek deneyimleri okuyabilir."
    },
    {
      id: 2,
      question: "Platformda nasıl yorum yapabilirim?",
      answer: "Yorum yapabilmek için önce hesap oluşturmanız ve e-posta adresinizi doğrulamanız gerekiyor. Giriş yaptıktan sonra istediğiniz üniversite veya bölüm sayfasına giderek yorum formunu doldurabilirsiniz."
    },
    {
      id: 3,
      question: "Yorumlarım hemen yayınlanır mı?",
      answer: "Hayır, yorumlarınız önce admin onayından geçer. Bu süreç genellikle 24-48 saat sürer. Onaylanan yorumlar platformda yayınlanır."
    },
    {
      id: 4,
      question: "E-posta doğrulama linki gelmedi, ne yapmalıyım?",
      answer: "E-posta doğrulama linki spam klasörünüzde olabilir. Eğer bulamazsanız, giriş sayfasındaki 'Şifremi Unuttum' bölümünden yeni bir doğrulama e-postası isteyebilirsiniz."
    },
    {
      id: 5,
      question: "Şifremi unuttum, nasıl sıfırlayabilirim?",
      answer: "Giriş sayfasında 'Şifremi Unuttum' butonuna tıklayarak e-posta adresinizi girin. Size şifre sıfırlama linki gönderilecektir."
    },
    {
      id: 6,
      question: "Hangi üniversiteler ve bölümler platformda yer alıyor?",
      answer: "Platformda Türkiye'deki tüm devlet ve vakıf üniversiteleri ile bölümleri yer almaktadır. Yeni üniversiteler ve bölümler sürekli eklenmektedir."
    },
    {
      id: 7,
      question: "Yorumlarımı düzenleyebilir miyim?",
      answer: "Evet, profil sayfanızdan yaptığınız yorumları düzenleyebilir veya silebilirsiniz. Ancak onaylanmış yorumları düzenlemek için admin onayı gerekebilir."
    },
    {
      id: 8,
      question: "Platform ücretsiz mi?",
      answer: "Evet, Uniyorum platformu tamamen ücretsizdir. Herhangi bir ücret ödemeden tüm özellikleri kullanabilirsiniz."
    },
    {
      id: 9,
      question: "Yanlış bilgi paylaşıldığını düşünüyorum, ne yapabilirim?",
      answer: "Yanlış veya uygunsuz içerik gördüğünüzde iletişim sayfamızdan bize bildirebilirsiniz. İçerik inceleme sürecinden sonra gerekli işlemler yapılacaktır."
    },
    {
      id: 10,
      question: "Google hesabımla giriş yapabilir miyim?",
      answer: "Evet, Google hesabınızla giriş yapabilirsiniz. Bu özellik sayesinde hızlı ve güvenli bir şekilde platforma erişebilirsiniz."
    },
    {
      id: 11,
      question: "Profil bilgilerimi nasıl güncelleyebilirim?",
      answer: "Profil sayfanıza giderek kişisel bilgilerinizi, bio'nuzu ve diğer bilgilerinizi güncelleyebilirsiniz. Değişiklikler anında kaydedilir."
    },
    {
      id: 12,
      question: "Platformda arama yapabilir miyim?",
      answer: "Evet, ana sayfadaki arama çubuğunu kullanarak üniversite ve bölüm arayabilirsiniz. Arama sonuçları anında görüntülenir."
    },
    {
      id: 13,
      question: "Üniversite yorumları güvenilir mi?",
      answer: "Evet, tüm yorumlar gerçek öğrenci deneyimlerine dayanmaktadır. Yorumlar admin onayından geçer ve spam içerikler filtrelenir."
    },
    {
      id: 14,
      question: "Hangi üniversiteler en çok yorum alıyor?",
      answer: "Boğaziçi, ODTÜ, İTÜ, Hacettepe gibi büyük üniversiteler en çok yorum alan üniversitelerdir. Ancak tüm üniversiteler için yorum bulabilirsiniz."
    },
    {
      id: 15,
      question: "Bölüm karşılaştırması yapabilir miyim?",
      answer: "Evet, farklı üniversitelerdeki aynı bölümleri karşılaştırabilirsiniz. Yorumlar ve puanlar size yardımcı olacaktır."
    },
    {
      id: 16,
      question: "Platform mobil uyumlu mu?",
      answer: "Evet, ÜniYorum tamamen mobil uyumludur. Telefon, tablet ve bilgisayardan rahatlıkla kullanabilirsiniz."
    },
    {
      id: 17,
      question: "Yorum yaparken anonim kalabilir miyim?",
      answer: "Hayır, yorum yaparken kullanıcı adınız görünür. Bu, platformun güvenilirliği için gereklidir."
    },
    {
      id: 18,
      question: "Hangi bölümler en popüler?",
      answer: "Tıp, Hukuk, Mühendislik, İşletme ve Bilgisayar Mühendisliği en popüler bölümlerdir. Detaylı istatistikler için bölüm sayfalarını ziyaret edin."
    },
    {
      id: 19,
      question: "Platform sürekli güncelleniyor mu?",
      answer: "Evet, yeni üniversiteler, bölümler ve özellikler sürekli eklenmektedir. Platform sürekli geliştirilmektedir."
    },
    {
      id: 20,
      question: "Yorumlarımı beğenebilir miyim?",
      answer: "Evet, diğer kullanıcıların yorumlarını beğenebilir ve yorum yapabilirsiniz. Bu, platformun sosyal yönünü güçlendirir."
    }
  ];

  const toggleFaq = (id) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 py-12">
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(faqStructuredData)}
        </script>
      </Helmet>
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
              className="w-20 h-20 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full mx-auto mb-4 flex items-center justify-center"
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-white text-2xl">❓</span>
            </motion.div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Sık Sorulan Sorular
            </h1>
            <p className="text-lg text-gray-600">
              Platform hakkında merak ettiğiniz her şey
            </p>
          </motion.div>

          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {faqs.map((faq, index) => (
              <motion.div
                key={faq.id}
                className="bg-gradient-to-r from-white to-gray-50 rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <motion.button
                  className="w-full px-6 py-4 text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  onClick={() => toggleFaq(faq.id)}
                  whileHover={{ backgroundColor: 'rgba(147, 51, 234, 0.05)' }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="font-semibold text-gray-900 text-lg">
                    {faq.question}
                  </span>
                  <motion.span
                    className="text-purple-600 text-xl"
                    animate={{ rotate: openFaq === faq.id ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {openFaq === faq.id ? '−' : '+'}
                  </motion.span>
                </motion.button>
                
                <AnimatePresence>
                  {openFaq === faq.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-4 text-gray-700 leading-relaxed">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>

          <motion.div 
            className="mt-8 p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.0 }}
          >
            <h2 className="text-2xl font-bold text-purple-800 mb-4 flex items-center gap-2">
              <span className="text-2xl">💬</span>
              Hala Sorunuz mu Var?
            </h2>
            <p className="text-gray-700 mb-4">
              Burada aradığınız cevabı bulamadıysanız, bizimle iletişime geçebilirsiniz. 
              Size en kısa sürede yardımcı olmaya çalışacağız.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a 
                href="/contact" 
                className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                📧 İletişime Geç
              </a>
              <a 
                href="/help" 
                className="inline-block px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-medium rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                🆘 Yardım Al
              </a>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default FAQ; 