'use client'

import { useMemo, useState } from 'react'
import { AddProductButton, CartButton, OrderProvider } from '../components/order-system'
import { ArrowLeft, ArrowUpLeft, Camera, ChevronDown, MapPin, Menu as MenuIcon, Search, Star, X } from 'lucide-react'
import { categories, products } from '../lib/menu'

const wa = 'https://wa.me/201103034007'
const message = 'مرحباً دبوس، عايز أستفسر عن المنيو والطلبات.'
const waLink = `${wa}?text=${encodeURIComponent(message)}`

const photo = (id: string, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`

function Header() {
  const [open, setOpen] = useState(false)
  const links = [['الرئيسية', '#home'], ['المنيو', '#menu'], ['حكاية دبوس', '#about'], ['موقعنا', '#location']]
  return <header className="site-header"><div className="header-inner">
    <a className="brand" href="#home" aria-label="دبوس - الرئيسية"><img src="/images/logo_brand.png" alt="شعار دبوس" /></a>
    <button className="mobile-toggle" aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <MenuIcon />}</button>
    <nav className={open ? 'nav-links is-open' : 'nav-links'} aria-label="التنقل الرئيسي">{links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}</nav>
    <CartButton />
    <a className="button button-small header-order" href="#menu">اطلب دلوقتي <ArrowLeft size={17} /></a>
  </div></header>
}

function Hero() {
  return <section className="hero" id="home"><div className="hero-copy">
    <div className="eyebrow"><span className="eyebrow-dot" /> طعم يستاهل الحكاية</div>
    <h1>مش أي دبوس<br />يبقى <span>دبوس!</span></h1>
    <p>طعم مختلف، قرمشة تحكي حكاية، وبرجر معمول بحب. اكتشف تجربة دبوس واستمتع بأكل يستاهل التجربة.</p>
    <div className="hero-actions"><a className="button" href={waLink} target="_blank" rel="noreferrer">اطلب دلوقتي <ArrowLeft size={18} /></a><a className="text-link" href="#menu">اكتشف المنيو <ArrowUpLeft size={18} /></a></div>
    <div className="hero-note"><span className="note-mark">د</span><span>لحظات لذيذة<br /><b>تبدأ من هنا</b></span></div>
  </div><div className="hero-visual"><div className="hero-photo" role="img" aria-label="برجر شهي مع البطاطس المقرمشة" /><div className="hero-stamp"><span>قرمشة</span><b>تفرق</b><span>من أول قضمة</span></div><span className="hero-side-note">MADE TO MAKE YOU SMILE</span></div><div className="hero-bottom"><span>01 — 04</span><span>الطعم اللي يفضل في بالك</span><a href="#categories" aria-label="انتقل للأقسام"><ChevronDown size={18} /></a></div></section>
}

function CategoryStrip() {
  return <section className="category-section" id="categories"><div className="section-top"><div><span className="kicker">اختار اللي بتحبه</span><h2>كل مزاج وله <em>طعم.</em></h2></div><a href="#menu" className="text-link">شوف المنيو <ArrowLeft size={16} /></a></div><div className="category-row">
    {[['برجر', 'photo-1550547660-d9450f859349', '01'], ['فراخ مقرمشة', 'photo-1626082927389-6cd097cdc6ec', '02'], ['وجبات', 'photo-1562967914-608f82629710', '03'], ['إضافات ومشروبات', 'photo-1573080496219-bb080dd4f877', '04']].map(([name, image, n]) => <a className="category-card" href="#menu" key={name}><img src={photo(image, 620)} alt={name} loading="lazy" /><span className="category-number">{n}</span><span className="category-title">{name}<ArrowUpLeft size={19} /></span></a>)}
  </div></section>
}

function MenuSection() {
  const [active, setActive] = useState('الكل')
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLocaleLowerCase('ar')
  const visible = useMemo(() => products.filter(product =>
    (active === 'الكل' || product.category === active) &&
    `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase('ar').includes(normalizedQuery)
  ), [active, normalizedQuery])

  return <section className="menu-section" id="menu"><div className="menu-heading"><div><span className="kicker">المنيو الرسمية</span><h2>اختار أكلك <em>المفضل</em></h2><p>الأصناف والتفاصيل والأسعار من منيو دبوس.</p></div><div className="menu-search"><Search size={18} /><input aria-label="ابحث في المنيو" placeholder="دور على أكلك المفضل..." value={query} onChange={event => setQuery(event.target.value)} />{query && <button aria-label="مسح البحث" onClick={() => setQuery('')}><X size={17} /></button>}</div></div>
    <div className="filters" role="group" aria-label="تصفية حسب النوع">{categories.map(item => <button key={item} className={active === item ? 'filter active' : 'filter'} onClick={() => setActive(item)} aria-pressed={active === item}>{item}</button>)}</div>
    {visible.length ? <div className="product-grid">{visible.map(item => <article className="product-card" key={item.name}><div className={`product-image ${item.image.endsWith('.png') ? 'product-image-contain' : ''}`}><img src={item.image} alt={`${item.name} من منيو دبوس`} loading="lazy" />{item.tag && <span className="product-tag">{item.tag}</span>}</div><div className="product-info"><div className="product-description"><span className="product-category">{item.category}</span><h3>{item.name}</h3><p>{item.description}</p></div><div className="product-prices">{(item.priceOptions ?? [{ label: 'السعر', price: item.price! }]).map(option => <AddProductButton key={option.label} product={item} option={option.label} price={option.price} />)}</div>{item.combo && <p className="combo-note">إضافة كومبو بطاطس ومشروب بـ ٥٠ ج</p>}</div></article>)}</div> : <div className="empty-state"><span>؟</span><h3>ملقيناش اللي بتدور عليه</h3><p>جرّب كلمة تانية أو اختار قسم مختلف.</p></div>}
    <div className="menu-disclaimer">الأسعار بالجنيه المصري كما وردت في المنيو المرسلة. قد تتغير الأسعار أو الأصناف؛ يرجى التأكد عند الطلب.</div>
  </section>
}

function StoryAndFeatures() {
  return <><section className="story-section" id="about"><div className="story-image"><img src={photo('photo-1626082927389-6cd097cdc6ec', 1100)} alt="دجاج مقرمش يقدم من دبوس" loading="lazy" /><span className="story-image-label">طعم يفرّح القلب</span></div><div className="story-copy"><span className="kicker">من قلب دبوس</span><h2>الحكاية مش في<br />الدبوس... <em>في الطعم.</em></h2><p>في دبوس، بنحب نخلي كل وجبة تجربة مميزة. من البرجر لحد الفراخ المقرمشة، هدفنا نقدم تجربة أكل تجمع بين الطعم المميز والتقديم اللي يفتح النفس.</p><a className="button button-outline" href={waLink} target="_blank" rel="noreferrer">خلينا نحكيلك أكتر <ArrowLeft size={18} /></a></div></section><section className="promise-section"><div className="promise-heading"><span className="kicker">تفاصيل صغيرة، فرق كبير</span><h2>ليه <em>دبوس؟</em></h2></div><div className="promise-grid">{[['01', 'طعم يستاهل التجربة', 'كل اختيار معمول عشان يسيب ذكرى حلوة.'], ['02', 'اختيارات متنوعة', 'من البرجر للفراخ، اختار اللي على مزاجك.'], ['03', 'طلب سهل وبسيط', 'تواصل معانا مباشرة وخلي الباقي علينا.'], ['04', 'اهتمام بالتفاصيل', 'لأن اللحظات الحلوة تبدأ من التفاصيل.']].map(([number, title, description]) => <article className="promise-item" key={number}><span>{number}</span><Star size={18} /><h3>{title}</h3><p>{description}</p></article>)}</div></section></>
}

function SocialLocation() {
  return <><section className="social-section"><div className="social-copy"><span className="kicker">خلينا على تواصل</span><h2>اللمة الحلوة<br />مكانها <em>إنستجرام.</em></h2><p>تابعنا وشوف كل جديد من عالم دبوس.</p><a className="button button-outline" href="https://www.instagram.com/dabbous.eg/" target="_blank" rel="noreferrer"><Camera size={18} /> تابعنا على إنستجرام</a></div><div className="social-collage"><img src={photo('photo-1568901346375-23c9450c58cd', 700)} alt="برجر دبوس" loading="lazy" /><img src={photo('photo-1562967914-608f82629710', 700)} alt="وجبة شهية" loading="lazy" /><img src={photo('photo-1573080496219-bb080dd4f877', 700)} alt="بطاطس مقرمشة" loading="lazy" /></div></section><section className="location-section" id="location"><div className="location-info"><span className="kicker">مستنيين زيارتك</span><h2>قربنا عليك،<br /><em>تعالى زورنا.</em></h2><div className="address"><MapPin size={20} /><p>فاميلي أرينا - جنة أكتوبر<br />خلف نادي الصيد، 6 أكتوبر، مصر.</p></div><a className="text-link" href="https://www.google.com/maps?q=%D9%81%D8%A7%D9%85%D9%8A%D9%84%D9%8A%20%D8%A3%D8%B1%D9%8A%D9%86%D8%A7%20-%20%D8%AC%D9%86%D8%A9%20%D8%A3%D9%83%D8%AA%D9%88%D8%A8%D8%B1%20-%20%D8%AE%D9%84%D9%81%20%D9%86%D8%A7%D8%AF%D9%8A%20%D8%A7%D9%84%D8%B5%D9%8A%D8%AF%2C%206%20October%20City%2C%20Egypt" target="_blank" rel="noreferrer">افتح الموقع على الخريطة <ArrowUpLeft size={18} /></a></div><div className="map-frame"><iframe title="خريطة موقع مطعم دبوس في 6 أكتوبر" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=%D9%81%D8%A7%D9%85%D9%8A%D9%84%D9%8A%20%D8%A3%D8%B1%D9%8A%D9%86%D8%A7%20-%20%D8%AC%D9%86%D8%A9%20%D8%A3%D9%83%D8%AA%D9%88%D8%A8%D8%B1%20-%20%D8%AE%D9%84%D9%81%20%D9%86%D8%A7%D8%AF%D9%8A%20%D8%A7%D9%84%D8%B5%D9%8A%D8%AF%2C%206%20October%20City%2C%20Egypt&output=embed" /></div></section></>
}

function Footer() {
  return <footer className="footer"><div className="footer-main"><div className="footer-brand"><img src="/images/logo_brand.png" alt="شعار دبوس" /><p>مش أي دبوس يبقى دبوس!</p><span>الطعم اللي يفضل في بالك.</span></div><div className="footer-links"><span className="footer-label">لفّة سريعة</span><a href="#home">الرئيسية</a><a href="#menu">المنيو</a><a href="#about">حكاية دبوس</a><a href="#location">موقعنا</a></div><div className="footer-links"><span className="footer-label">تعالى نرغي</span><a href="tel:+201103034007">011 03034007</a><a href={waLink} target="_blank" rel="noreferrer">واتساب</a><a href="https://www.instagram.com/dabbous.eg/" target="_blank" rel="noreferrer">إنستجرام</a><a href="https://www.facebook.com/DabbousRestaurant/" target="_blank" rel="noreferrer">فيسبوك</a></div><a className="footer-cta" href={waLink} target="_blank" rel="noreferrer"><span>جعان؟</span><b>اطلب دلوقتي</b><ArrowUpLeft size={23} /></a></div><div className="footer-bottom"><span>© 2026 دبوس. جميع الحقوق محفوظة.</span><span>فاميلي أرينا، 6 أكتوبر، مصر</span></div></footer>
}

export default function Page() {
  return <OrderProvider><main dir="rtl"><Header /><Hero /><div className="marquee" aria-label="دبوس، الطعم اللي يفرق"><span>مش أي دبوس يبقى دبوس</span><i>✳</i><span>الطعم اللي يفرق</span><i>✳</i><span>قرمشة تحكي حكاية</span><i>✳</i><span>مش أي دبوس يبقى دبوس</span></div><CategoryStrip /><MenuSection /><StoryAndFeatures /><SocialLocation /><Footer /><a className="floating-whatsapp" href={waLink} target="_blank" rel="noreferrer" aria-label="تواصل مع دبوس عبر واتساب"><span>واتساب</span><span className="whatsapp-mark">↗</span></a></main></OrderProvider>
}
