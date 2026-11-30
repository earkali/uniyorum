import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="flex-1 bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100">
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 max-w-6xl">
        
        {/* Hero Section */}
        <div className="text-center mb-12 sm:mb-16 animate-fade-in-up">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-gray-900">
            Hakkımızda
          </h1>
          <p className="text-xl sm:text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed font-medium">
            Türkiye'nin en kapsamlı üniversite karşılaştırma platformu olarak, 
            öğrencilere gerçek deneyimler ve güvenilir bilgiler sunuyoruz.
          </p>
        </div>

        {/* Misyon ve Vizyon */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 mb-16">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/20 animate-fade-in-up">
            <div className="text-4xl mb-4">🎯</div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-gray-900">Misyonumuz</h2>
            <p className="text-gray-700 leading-relaxed text-base font-medium">
              Türkiye'deki tüm üniversite adaylarına, gerçek öğrenci deneyimleri ve 
              kapsamlı değerlendirmeler sunarak, en doğru üniversite seçimini yapmalarına 
              yardımcı olmak. Şeffaf, güvenilir ve güncel bilgilerle eğitim yolculuklarında 
              rehberlik etmek.
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/20 animate-fade-in-up">
            <div className="text-4xl mb-4">🌟</div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-gray-900">Vizyonumuz</h2>
            <p className="text-gray-700 leading-relaxed text-base font-medium">
              Türkiye'nin en güvenilir ve kapsamlı üniversite platformu olarak, 
              eğitim sektöründe şeffaflık ve kalite standartlarını yükseltmek. 
              Öğrencilerin geleceklerini şekillendiren kararlarında en büyük 
              yardımcıları olmak.
            </p>
          </div>
        </div>

        {/* Değerlerimiz */}
        <div className="mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12 text-gray-900">Değerlerimiz</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20 text-center animate-fade-in-up">
              <div className="text-3xl mb-3">🔍</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Şeffaflık</h3>
              <p className="text-gray-700 text-base font-medium">
                Tüm değerlendirmeler ve bilgiler açık, doğru ve güncel tutulur.
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20 text-center animate-fade-in-up">
              <div className="text-3xl mb-3">🤝</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Güvenilirlik</h3>
              <p className="text-gray-700 text-base font-medium">
                Gerçek öğrenci deneyimleri ve doğrulanmış bilgiler sunuyoruz.
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20 text-center animate-fade-in-up">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Kapsamlılık</h3>
              <p className="text-gray-700 text-base font-medium">
                200+ üniversite ve 1000+ bölüm hakkında detaylı bilgi.
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20 text-center animate-fade-in-up">
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Hız</h3>
              <p className="text-gray-700 text-base font-medium">
                Anında erişim ve güncel bilgilerle hızlı karar verme.
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20 text-center animate-fade-in-up">
              <div className="text-3xl mb-3">🎓</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Uzmanlık</h3>
              <p className="text-gray-700 text-base font-medium">
                Eğitim sektöründe uzmanlaşmış ekibimizle profesyonel hizmet.
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20 text-center animate-fade-in-up">
              <div className="text-3xl mb-3">💡</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">İnovasyon</h3>
              <p className="text-gray-700 text-base font-medium">
                Sürekli gelişim ve yenilikçi çözümlerle öncü platform.
              </p>
            </div>
          </div>
        </div>

        {/* İstatistikler */}
        <div className="mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12 text-gray-900">Platform İstatistikleri</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-center text-white shadow-xl animate-fade-in-up">
              <div className="text-3xl sm:text-4xl font-bold mb-2">200+</div>
              <div className="text-sm sm:text-base opacity-90">Üniversite</div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-center text-white shadow-xl animate-fade-in-up">
              <div className="text-3xl sm:text-4xl font-bold mb-2">1000+</div>
              <div className="text-sm sm:text-base opacity-90">Bölüm</div>
            </div>

            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-6 text-center text-white shadow-xl animate-fade-in-up">
              <div className="text-3xl sm:text-4xl font-bold mb-2">50K+</div>
              <div className="text-sm sm:text-base opacity-90">Kullanıcı</div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-center text-white shadow-xl animate-fade-in-up">
              <div className="text-3xl sm:text-4xl font-bold mb-2">∞</div>
              <div className="text-sm sm:text-base opacity-90">Yorum</div>
            </div>
          </div>
        </div>

        {/* Ekibimiz */}
        <div className="mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12 text-gray-900">Ekibimiz</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 text-center shadow-xl border border-white/20 animate-fade-in-up">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-6 flex items-center justify-center text-white text-3xl font-bold">
                UY
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">ÜniYorum Ekibi</h3>
              <p className="text-gray-700 text-base mb-4 font-medium">
                Eğitim teknolojileri ve veri analizi konularında uzmanlaşmış profesyonel ekibimiz.
              </p>
              <div className="flex justify-center space-x-3">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">Eğitim</span>
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">Teknoloji</span>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 text-center shadow-xl border border-white/20 animate-fade-in-up">
              <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-teal-600 rounded-full mx-auto mb-6 flex items-center justify-center text-white text-3xl font-bold">
                KV
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Kalite Kontrol</h3>
              <p className="text-gray-700 text-base mb-4 font-medium">
                Tüm içeriklerin doğruluğunu ve güncelliğini sağlayan kalite kontrol ekibimiz.
              </p>
              <div className="flex justify-center space-x-3">
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">Kalite</span>
                <span className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-sm font-medium">Kontrol</span>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 text-center shadow-xl border border-white/20 animate-fade-in-up">
              <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-600 rounded-full mx-auto mb-6 flex items-center justify-center text-white text-3xl font-bold">
                DK
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Destek Ekibi</h3>
              <p className="text-gray-700 text-base mb-4 font-medium">
                7/24 kullanıcı desteği sağlayan deneyimli müşteri hizmetleri ekibimiz.
              </p>
              <div className="flex justify-center space-x-3">
                <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">Destek</span>
                <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">7/24</span>
              </div>
            </div>
          </div>
        </div>

        {/* İletişim CTA */}
        <div className="text-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 sm:p-12 text-white shadow-2xl animate-fade-in-up">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Bizimle İletişime Geçin</h2>
          <p className="text-xl mb-6 opacity-90 max-w-2xl mx-auto font-medium">
            Sorularınız, önerileriniz veya işbirliği talepleriniz için bizimle iletişime geçebilirsiniz.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="mailto:iletisim@uniyorum.org"
              className="bg-white text-blue-600 px-8 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              📧 E-posta Gönder
            </a>
            <Link 
              to="/contact"
              className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-blue-600 transition-all duration-200"
            >
              📞 İletişim Formu
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default About; 