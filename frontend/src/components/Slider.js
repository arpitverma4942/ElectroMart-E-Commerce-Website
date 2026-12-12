import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  { title: 'iPhone 15 Pro Max', subtitle: 'Titanium. So strong. So light. So Pro.', tag: 'NEW ARRIVAL', discount: '10% OFF', price: '₹1,34,900', cta: 'Shop Now', link: '/products?category=Mobiles', bg: 'linear-gradient(135deg, #0A0E1A 0%, #1A1035 50%, #0D1B2A 100%)', accent: '#00D4FF', img: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&q=80', glow: 'rgba(0,212,255,0.3)' },
  { title: 'MacBook Pro M3', subtitle: 'Mind-blowing. Head-turning. Game-changing.', tag: 'BEST SELLER', discount: '9% OFF', price: '₹1,99,900', cta: 'Explore Now', link: '/products?category=Laptops', bg: 'linear-gradient(135deg, #0A0E1A 0%, #1A2010 50%, #0D1B0A 100%)', accent: '#10B981', img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80', glow: 'rgba(16,185,129,0.3)' },
  { title: 'Sony Bravia XR OLED', subtitle: 'Where picture meets perfection.', tag: 'HOT DEAL', discount: '16% OFF', price: '₹2,49,900', cta: 'Buy Now', link: '/products?category=TVs', bg: 'linear-gradient(135deg, #0A0E1A 0%, #1A0A0A 50%, #2A0D0D 100%)', accent: '#FF6B35', img: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&q=80', glow: 'rgba(255,107,53,0.3)' }
];

export default function Slider() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => goNext(), 5000);
    return () => clearInterval(interval);
  }, [current]);

  const goTo = (index) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => { setCurrent(index); setAnimating(false); }, 300);
  };
  const goNext = () => goTo((current + 1) % slides.length);
  const goPrev = () => goTo((current - 1 + slides.length) % slides.length);
  const slide = slides[current];

  return (
    <div style={{ ...styles.slider, background: slide.bg }}>
      <style>{`
        .slider-inner { display: flex; align-items: center; justify-content: space-between; gap: 40px; padding: 60px 16px; position: relative; z-index: 1; }
        .slider-img-wrap { flex: 1; display: flex; justify-content: center; align-items: center; position: relative; }
        .slider-img { max-width: 100%; max-height: 380px; object-fit: contain; position: relative; z-index: 1; filter: drop-shadow(0 20px 40px rgba(0,0,0,0.5)); }
        @media (max-width: 768px) {
          .slider-inner { flex-direction: column-reverse !important; padding: 30px 16px 20px !important; gap: 16px !important; text-align: center; }
          .slider-img { max-height: 180px !important; }
          .slider-title { font-size: 1.4rem !important; }
          .slider-price { font-size: 20px !important; }
          .slider-subtitle { font-size: 13px !important; }
          .slider-cta { padding: 10px 20px !important; font-size: 13px !important; }
        }
        @media (max-width: 480px) {
          .slider-img-wrap { display: none; }
          .slider-inner { padding: 28px 16px !important; }
          .slider-title { font-size: 1.2rem !important; }
        }
      `}</style>

      <div style={{ position: 'absolute', top: '50%', right: '20%', width: 350, height: 350, borderRadius: '50%', background: slide.glow, filter: 'blur(80px)', transform: 'translateY(-50%)', opacity: 0.4 }} />

      <div className="container slider-inner" style={{ opacity: animating ? 0 : 1, transition: 'opacity 0.3s ease' }}>
        {/* Content */}
        <div style={{ flex: 1, maxWidth: 520 }}>
          <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 800, letterSpacing: 1, marginBottom: 10, background: slide.accent, color: '#000' }}>{slide.tag}</span>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6, color: slide.accent, letterSpacing: 1 }}>{slide.discount}</div>
          <h1 className="slider-title" style={{ fontFamily: "'Orbitron', monospace", fontSize: 'clamp(1.4rem, 4vw, 2.8rem)', fontWeight: 900, lineHeight: 1.2, marginBottom: 10, color: '#fff' }}>{slide.title}</h1>
          <p className="slider-subtitle" style={{ color: '#94A3B8', fontSize: 15, marginBottom: 14, lineHeight: 1.5 }}>{slide.subtitle}</p>
          <div className="slider-price" style={{ fontSize: 26, fontWeight: 700, color: '#FFD700', marginBottom: 20, fontFamily: "'Orbitron', monospace" }}>{slide.price}</div>
          <Link to={slide.link} className="slider-cta btn" style={{ padding: '12px 26px', fontSize: 14, fontWeight: 700, borderRadius: 8, background: slide.accent, color: '#000', boxShadow: `0 0 25px ${slide.glow}`, display: 'inline-block' }}>
            {slide.cta} →
          </Link>
        </div>

        {/* Image */}
        <div className="slider-img-wrap">
          <div style={{ position: 'absolute', width: '80%', height: '80%', borderRadius: '50%', background: slide.glow, filter: 'blur(50px)', opacity: 0.5 }} />
          <img src={slide.img} alt={slide.title} className="slider-img" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500&q=80'; }} />
        </div>
      </div>

      <button onClick={goPrev} style={{ ...styles.navBtn, left: 10 }}><ChevronLeft size={20} /></button>
      <button onClick={goNext} style={{ ...styles.navBtn, right: 10 }}><ChevronRight size={20} /></button>

      <div style={styles.dots}>
        {slides.map((_, i) => (
          <button key={i} onClick={() => goTo(i)}
            style={{ height: 8, borderRadius: 4, border: 'none', cursor: 'pointer', transition: 'all 0.3s', background: i === current ? slide.accent : 'rgba(255,255,255,0.3)', width: i === current ? 24 : 8 }} />
        ))}
      </div>
    </div>
  );
}

const styles = {
  slider: { position: 'relative', overflow: 'hidden', minHeight: 400, display: 'flex', alignItems: 'center', transition: 'background 0.6s ease' },
  navBtn: { position: 'absolute', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer', zIndex: 2 },
  dots: { position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6, alignItems: 'center' }
};
