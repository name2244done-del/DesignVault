import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown, ArrowRight, ChevronDown, Crown, Flame, Grid2X2,
  Image as ImageIcon, Laptop, Mail, Menu, Moon, Mouse, Palette,
  Play, Sparkles, Sun, UserRound, X, Eye
} from 'lucide-react';

const categories = [
  { name: 'Website UI', icon: Laptop, image: 'photo-1460925895917-afdab827c52f' },
  { name: 'Anime', icon: Sparkles, image: 'photo-1578632767115-351cf4d69c9a' },
  { name: 'Graphic Design', icon: Palette, image: 'photo-1541701494587-cb58502866ab' },
  { name: 'App UI', icon: ImageIcon, image: 'photo-1512941937669-90a1b58e7e9c' },
  { name: 'Logos', icon: Crown, image: 'photo-1626785774573-4b799315345d' },
  { name: 'Backgrounds', icon: ImageIcon, image: 'photo-1500530855697-b586d89ba3ee' },
];
const designs = [
  { title: 'Electric Dreams', category: 'Anime', author: 'Kaito Studio', image: 'photo-1519608487953-e999c86e7455', tag: 'Featured' },
  { title: 'Neon Metropolis', category: 'Website UI', author: 'Pixel Theory', image: 'photo-1519608487953-e999c86e7455', tag: 'Popular' },
  { title: 'Cloud Kingdom', category: 'Backgrounds', author: 'Mira Visuals', image: 'photo-1470770841072-f978cf4d019e', tag: 'New' },
  { title: 'Crimson Ronin', category: 'Anime', author: 'Studio Kuro', image: 'photo-1518709268805-4e9042af9f23', tag: 'Trending' },
  { title: 'Minimal Objects', category: 'Graphic Design', author: 'Form & Function', image: 'photo-1550745165-9bc0b252726f', tag: 'Featured' },
  { title: 'Aurora Interface', category: 'App UI', author: 'Northstar', image: 'photo-1550745165-9bc0b252726f', tag: 'New' },
];
const photo = (id: string) => id.includes(' ') ? '' : `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;

export default function App() {
  const [active, setActive] = useState('All');
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [light, setLight] = useState(false);
  const filtered = useMemo(() => designs.filter(d =>
    (active === 'All' || d.category === active) &&
    (d.title + d.category + d.author).toLowerCase().includes(query.toLowerCase())
  ), [active, query]);

  return <main className={light ? 'app light' : 'app'}>
    <div className="ambient" aria-hidden="true" />
    <video className="fixed-video" autoPlay muted loop playsInline poster={photo('photo-1519608487953-e999c86e7455')}>
      <source src="/videos/background.mp4" type="video/mp4" />
    </video>
    <div className="video-shade" />
    <header className="topbar glass">
      <a className="brand" href="#home"><span className="brand-mark">V</span><span>Design<span className="brand-accent">Vault</span></span></a>
      <nav className={menuOpen ? 'nav open' : 'nav'}>
        <a className="nav-link active" href="#home"><Grid2X2 size={16}/> Home</a>
        <a className="nav-link" href="#gallery"><ImageIcon size={16}/> Gallery</a>
        <a className="nav-link" href="#categories">Categories <ChevronDown size={14}/></a>
        <a className="nav-link" href="#trending"><Flame size={16}/> Trending</a>
        <a className="nav-link" href="#about"><UserRound size={16}/> About</a>
        <a className="nav-link" href="#contact"><Mail size={16}/> Contact</a>
      </nav>
      <div className="nav-actions">
        <label className="search glass"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search designs..."/></label>
        <button className="icon-btn glass" aria-label="Toggle theme" onClick={()=>setLight(!light)}>{light ? <Moon size={18}/> : <Sun size={18}/>}</button>
        <button className="avatar" aria-label="Profile"><UserRound size={18}/></button>
        <button className="icon-btn mobile-menu" aria-label="Open menu" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>

    <section className="hero page-width" id="home">
      <motion.div className="hero-copy" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.8}}>
        <div className="eyebrow glass"><Sparkles size={14}/> DESIGN INSPIRATION, REIMAGINED</div>
        <h1>Discover stunning<br/><span>designs.</span></h1>
        <p>Explore exceptional UI, graphics and creative work from around the world. Find your next spark of inspiration.</p>
        <div className="hero-actions">
          <a className="primary-btn" href="#gallery"><Eye size={17}/> Explore Gallery <ArrowRight size={17}/></a>
          <a className="secondary-btn glass" href="#about"><Play size={16} fill="currentColor"/> Watch Video</a>
        </div>
        <div className="hero-note"><span className="pulse-dot"/> A world of creativity, in one place</div>
      </motion.div>
      <div className="scroll-cue"><Mouse size={23}/><span>SCROLL DOWN</span><ArrowDown size={17}/></div>
      <div className="hero-orb" aria-hidden="true"/>
    </section>

    <section className="category-panel glass page-width" id="categories">
      <div className="section-heading compact"><div><span className="section-icon"><Sparkles size={16}/></span><h2>Browse Categories</h2></div><a href="#gallery">View all <ArrowRight size={15}/></a></div>
      <div className="category-grid">
        {categories.map((c,i)=><button className={active===c.name?'category-card selected':'category-card'} key={c.name} onClick={()=>{setActive(active===c.name?'All':c.name);document.getElementById('gallery')?.scrollIntoView({behavior:'smooth'});}}>
          <img src={photo(c.image)} alt="" loading="lazy"/><span className="category-overlay"/><span className="category-label"><c.icon size={16}/>{c.name}</span>
        </button>)}
      </div>
    </section>

    <section className="content-section page-width" id="trending">
      <div className="section-heading"><div><span className="section-icon fire"><Flame size={17}/></span><h2>Trending Designs</h2></div><a href="#gallery">See more <ArrowRight size={15}/></a></div>
      <div className="design-grid">
        {designs.slice(0,4).map((d,i)=><motion.article className="design-card glass" key={d.title} whileHover={{y:-7}} transition={{duration:.22}}>
          <div className="design-image"><img src={photo(d.image)} alt={d.title} loading="lazy"/><span className="image-tag">{d.tag}</span><button className="view-btn" onClick={()=>{setActive(d.category);document.getElementById('gallery')?.scrollIntoView({behavior:'smooth'});}}>Explore <ArrowRight size={14}/></button></div>
          <div className="design-meta"><div><h3>{d.title}</h3><p>{d.author}</p></div><span className="design-category">{d.category}</span></div>
        </motion.article>)}
      </div>
    </section>

    <section className="content-section page-width" id="gallery">
      <div className="section-heading"><div><span className="section-icon"><Grid2X2 size={16}/></span><h2>Explore the Gallery</h2></div><span className="result-count">{filtered.length} designs</span></div>
      <div className="filter-row">{['All',...categories.map(c=>c.name)].map(c=><button key={c} className={active===c?'filter-chip active':'filter-chip'} onClick={()=>setActive(c)}>{c}</button>)}</div>
      {filtered.length ? <div className="design-grid gallery-grid">{filtered.map(d=><article className="design-card glass" key={d.title}><div className="design-image"><img src={photo(d.image)} alt={d.title} loading="lazy"/><span className="image-tag">{d.tag}</span></div><div className="design-meta"><div><h3>{d.title}</h3><p>{d.author}</p></div><span className="design-category">{d.category}</span></div></article>)}</div> : <div className="empty-state glass">No designs found. Try another search or category.</div>}
    </section>
    <footer className="footer glass page-width" id="contact"><a className="brand" href="#home"><span className="brand-mark">V</span><span>Design<span className="brand-accent">Vault</span></span></a><p id="about">A curated space for creative inspiration.</p><span>© 2026 DesignVault</span></footer>
  </main>;
}