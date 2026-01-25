'use client'

import React from 'react'
import Link from 'next/link'
import {
  FileText,
  Scissors,
  Scan,
  Globe,
  BarChart3,
  ArrowRight,
  ShieldCheck,
  Zap,
  Check,
  Play
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-primary/20">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-8 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-200">N</div>
          <span className="text-2xl font-black tracking-tight">NeoTest</span>
        </div>
        <div className="hidden md:flex items-center gap-8 font-bold text-sm text-slate-500">
          <a href="#features" className="hover:text-indigo-600 transition-colors">Özellikler</a>
          <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">Nasıl Çalışır</a>
          <a href="#pricing" className="hover:text-indigo-600 transition-colors">Fiyatlandırma</a>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-slate-600 font-bold hover:text-indigo-600 transition-colors"
          >
            Giriş Yap
          </Link>
          <Link
            href="/register"
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:scale-105 active:scale-95 transition-all shadow-xl shadow-indigo-200"
          >
            Kayıt Ol
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 pt-20 pb-20 text-center space-y-8 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-50 rounded-full blur-3xl -z-10"></div>

        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border border-indigo-100 animate-pulse">
          <Zap className="w-3 h-3 fill-current" /> Yeni: NeoTest v1.0 Yayında
        </div>

        <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] max-w-4xl mx-auto italic">
          SINAV HAZIRLAMAK <br /> <span className="text-indigo-600 not-italic">HİÇ BU KADAR</span> <br /> HIZLI OLMAMIŞTI.
        </h1>

        <p className="text-xl text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed">
          Yapay zeka destekli soru kırpma, saniyeler içinde dizgi ve mobil optik okuyucu ile öğretmenlerin en büyük yardımcısı.
        </p>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/register"
            className="w-full md:w-auto bg-indigo-600 text-white px-10 py-5 rounded-2xl font-black text-xl shadow-2xl shadow-indigo-200 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            ÜCRETSİZ BAŞLAYIN <ArrowRight className="w-6 h-6" />
          </Link>
          <div className="flex gap-4 w-full md:w-auto">
            <a
              href="#demo"
              className="flex-1 md:flex-initial bg-white border-2 border-slate-100 px-6 py-5 rounded-2xl font-bold text-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-indigo-600 text-indigo-600" /> DEMO İZLE
            </a>
            <Link
              href="/ocr"
              className="flex-1 md:flex-initial bg-white border-2 border-slate-100 px-6 py-5 rounded-2xl font-bold text-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
            >
              <Scan className="w-5 h-5 text-green-600" /> Optik Tara
            </Link>
          </div>
        </div>
      </section>

      {/* Demo Section */}
      <section id="demo" className="container mx-auto px-6 py-20">
        <div className="bg-slate-900 rounded-[40px] aspect-video w-full max-w-5xl mx-auto overflow-hidden shadow-2xl relative group cursor-pointer border-[12px] border-slate-800">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/20 to-transparent"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
              <Play className="w-10 h-10 fill-indigo-600 text-indigo-600 ml-1" />
            </div>
          </div>
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <h3 className="text-2xl font-black mb-2">NeoTest Nasıl Çalışır?</h3>
            <p className="text-slate-400 font-medium">2 dakikada komple bir sınavın nasıl hazırlandığını izleyin.</p>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-32 bg-indigo-600 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-48 -mt-48 blur-3xl"></div>
        <div className="container mx-auto px-6 relative">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4 italic uppercase">3 Adımda Sınavınız Hazır</h2>
            <p className="text-indigo-100 text-xl font-medium">Geleneksel yöntemleri unutun, NeoTest ile hızlanın.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { step: '01', title: 'Soruları Yükle', desc: 'PDF veya fotoğraf olarak elindeki soruları sisteme yükle. Akıllı kırpıcı ile saniyeler içinde sorularını ayıkla.' },
              { step: '02', title: 'Dizgiyi Oluştur', desc: 'Sorularını istediğin sıraya koy. A4 kağıdına otomatik dizgi yapılsın. Optik formunu seç.' },
              { step: '03', title: 'Okut ve Analiz Et', desc: 'Öğrenci yanıtlarını kamera ile tarat. Saniyeler içinde analiz sonuçları ve karneler hazır.' },
            ].map((s, i) => (
              <div key={i} className="relative">
                <div className="text-8xl font-black opacity-10 absolute -top-10 -left-6">{s.step}</div>
                <h3 className="text-3xl font-black mb-4 relative z-10">{s.title}</h3>
                <p className="text-indigo-100 font-medium leading-relaxed relative z-10">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="bg-slate-50 py-32">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'Soru Kırpma', desc: 'PDF ve görsellerden saniyeler içinde soru kesin ve hizalayın.', icon: Scissors, color: 'text-orange-600', bg: 'bg-orange-100' },
              { title: 'Online Sınav', desc: 'Hazırladığınız testleri tek tıkla süreli online sınavlara dönüştürün.', icon: Globe, color: 'text-blue-600', bg: 'bg-blue-100' },
              { title: 'Optik Okuyucu', desc: 'Telefon kamerası ile optik formları anında okuyun ve analiz edin.', icon: Scan, color: 'text-green-600', bg: 'bg-green-100' },
              { title: 'PDF Dizgisi', desc: 'A4 kağıdı üzerinde otomatik dizgi ve kitapçık oluşturma.', icon: FileText, color: 'text-purple-600', bg: 'bg-purple-100' },
              { title: 'Detaylı Analiz', desc: 'Öğrenci başarısını grafikler ve Excel raporları ile takip edin.', icon: BarChart3, color: 'text-red-600', bg: 'bg-red-100' },
              { title: 'Güvenli Altyapı', desc: 'Tüm sorularınız ve öğrenci verileriniz güvenle saklanır.', icon: ShieldCheck, color: 'text-slate-600', bg: 'bg-slate-200' },
            ].map((f, i) => (
              <div key={i} className="bg-white p-10 rounded-[32px] border border-slate-100 hover:shadow-2xl hover:shadow-indigo-500/5 hover:-translate-y-2 transition-all group">
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110", f.bg)}>
                  <f.icon className={cn("w-7 h-7", f.color)} />
                </div>
                <h3 className="text-2xl font-black mb-3">{f.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 container mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4 italic uppercase">Öğretmen Dostu Fiyatlandırma</h2>
          <p className="text-slate-500 text-xl font-medium">İhtiyacınıza uygun planı seçin, hemen başlayın.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[
            {
              name: 'Ücretsiz',
              price: '0₺',
              desc: 'Yeni başlayanlar için.',
              features: ['50 Soru Kırpma/ay', '3 Aktif Sınav', 'Sınırlı Analiz', 'Standart Optik Form']
            },
            {
              name: 'Pro',
              price: '199₺',
              desc: 'Profesyonel öğretmenler için.',
              features: ['Sınırsız Soru Kırpma', 'Sınırsız Sınav', 'Detaylı Başarı Analizi', 'Özel Optik Form Tasarımı', 'Excel/PDF Raporlama'],
              popular: true
            },
            {
              name: 'Kurumsal',
              price: 'İletişim',
              desc: 'Okullar ve kurslar için.',
              features: ['Çoklu Öğretmen Hesabı', 'Okul Geneli Analiz', 'Beyaz Etiket (White-label)', '7/24 Öncelikli Destek', 'Toplu Data İmport']
            }
          ].map((p, i) => (
            <div key={i} className={cn(
              "p-10 rounded-[40px] border flex flex-col relative",
              p.popular ? "bg-slate-900 text-white border-slate-900 shadow-2xl shadow-indigo-200 scale-105" : "bg-white border-slate-100"
            )}>
              {p.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">
                  EN POPÜLER
                </div>
              )}
              <h3 className="text-2xl font-black mb-2">{p.name}</h3>
              <p className={cn("font-medium mb-8", p.popular ? "text-slate-400" : "text-slate-500")}>{p.desc}</p>
              <div className="mb-10">
                <span className="text-5xl font-black">{p.price}</span>
                {p.price !== 'İletişim' && <span className="text-sm font-bold opacity-60 ml-2">/ay</span>}
              </div>
              <div className="space-y-4 mb-10 flex-grow">
                {p.features.map((f, fi) => (
                  <div key={fi} className="flex items-center gap-3">
                    <div className={cn("w-5 h-5 rounded-full flex items-center justify-center", p.popular ? "bg-indigo-600 text-white" : "bg-indigo-50 text-indigo-600")}>
                      <Check className="w-3 h-3" />
                    </div>
                    <span className="font-bold text-sm">{f}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/register"
                className={cn(
                  "w-full py-4 rounded-2xl font-black text-center transition-all",
                  p.popular ? "bg-indigo-600 text-white hover:bg-indigo-500" : "bg-slate-900 text-white hover:bg-slate-800"
                )}
              >
                BAŞLA
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-20 border-t border-slate-100">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black">N</div>
            <span className="text-xl font-black tracking-tight">NeoTest</span>
          </div>
          <p className="text-slate-400 font-medium italic">© 2026 NeoTest. Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  )
}
