import { useMemo, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ChevronDown, Crown, Flame, Grid2X2, Image as ImageIcon, Laptop, Mail, Menu, Moon, Mouse, Palette, Play, Search, Sparkles, Sun, UserRound, X, Eye } from 'lucide-react';

const categories = [
  { name: 'Website UI', icon: Laptop, image: 'photo-1460925895917-afdab827c52f', description: 'Landing pages, portfolios and web experiences.' },
  { name: 'Anime', icon: Sparkles, image: 'photo-1578632767115-351cf4d69c9a', description: 'Character art, scenes and anime-inspired visuals.' },
  { name: 'Graphic Design', icon: Palette, image: 'photo-1541701494587-cb58502866ab', description: 'Posters, compositions and visual identities.' },
  { name: 'App UI', icon: ImageIcon, image: 'photo-1512941937669-90a1b58e7e9c', description: 'Mobile interfaces and product concepts.' },
  { name: 'Logos', icon: Crown, image: 'photo-1626785774573-4b799315345d', description: 'Marks, symbols and brand explorations.' },
  { name: 'Backgrounds', icon: ImageIcon, image: 'photo-1500530855697-b586d89ba3ee', description: 'Atmospheric scenes and desktop wallpapers.' },
];
const designs = [
  { title: 'Electric Dreams', category: 'Anime', author: 'Kaito Studio', image: 'photo-1519608487953-e999c86e7455', tag: 'Featured' },
  { title: 'Neon Metropolis', category: 'Website UI', author: 'Pixel Theory', image: 'photo-1519608487953-e999c86e7455', tag: 'Popular' },
  { title: 'Cloud Kingdom', category: 'Backgrounds', author: 'Mira Visuals', image: 'photo-1470770841072-f978cf4d019e', tag: 'New' },
  { title: 'Crimson Ronin', category: 'Anime', author: 'Studio Kuro', image: 'photo-1518709268805-4e9042af9f23', tag: 'Trending' },
  { title: 'Minimal Objects', category: 'Graphic Design', author: 'Form & Function', image: 'photo-1550745165-9bc0b252726f', tag: 'Featured' },
  { title: 'Aurora Interface', category: 'App UI', author: 'Northstar', image: 'photo-1550745165-9bc0b252726f', tag: 'New' },
];
const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1100&q=85`;
const pageVideos: Record<string,string> = {
  '/': '/videos/home.mp4', '/gallery': '/videos/gallery.mp4',
  '/categories': '/videos/categories.mp4', '/trending': '/videos/trending.mp4',
  '/about': '/videos/about.mp4', '/contact': '/videos/contact.mp4',
};
const navItems = [
  {to:'/',label:'Home',icon:Grid2X2},{to:'/gallery',label:'Gallery',icon:ImageIcon},
  {to:'/categories',label:'Categories',icon:ChevronDown},{to:'/trending',label:'Trending',icon:Flame},
  {to:'/about',label:'About',icon:UserRound},{to:'/contact',label:'Contact',icon:Mail},
];

function Header({query,setQuery}:{query:string;setQuery:(v:string)=>void}) {
  const [menuOpen,setMenuOpen]=useState(false); const [light,setLight]=useState(false);
  return <header className="topbar glass">
    <Link className="brand" to="/"><span className="brand-mark">V</span><span>Design<span className="brand-accent">Vault</span></span></Link>
    <nav className={menuOpen?'nav open':'nav'}>{navItems.map(({to,label,icon:Icon})=><NavLink key={to} end={to==='/'} to={to} onClick={()=>setMenuOpen(false)} className={({isActive})=>isActive?'nav-link active':'nav-link'}><Icon size={16}/>{label}</NavLink>)}</nav>
    <div className="nav-actions"><label className="search glass"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search designs..."/></label>
      <button className="icon-btn glass" aria-label="Toggle theme" onClick={()=>setLight(!light)}>{light?<Moon size={18}/>:<Sun size={18}/>}</button>
      <button className="avatar" aria-label="Profile"><UserRound size={18}/></button>
      <button className="icon-btn mobile-menu" aria-label="Toggle navigation" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button>
    </div>
  </header>;
}
function DesignCard({d}:{d:typeof designs[number]}) {
  return <motion.article className="design-card glass" whileHover={{y:-6}} transition={{duration:.2}}>
    <div className="design-image"><img src={photo(d.image)} alt={d.title} loading="lazy"/><span className="image-tag">{d.tag}</span></div>
    <div className="design-meta"><div><h3>{d.title}</h3><p>{d.author}</p></div><span className="design-category">{d.category}</span></div>
  </motion.article>;
}
function SectionTitle({icon:Icon,title,link}:{icon:typeof Flame;title:string;link?:string}) {
  return <div className="section-heading"><div><span className="section-icon"><Icon size={16}/></span><h2>{title}</h2></div>{link&&<Link to={link}>View all <ArrowRight size={15}/></Link>}</div>;
}
function Home({query}:{query:string}) {
  return <><section className="hero page-width"><motion.div className="hero-copy" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.7}}>
    <div className="eyebrow glass"><Sparkles size={14}/> DESIGN INSPIRATION, REIMAGINED</div><h1>Discover stunning<br/><span>designs.</span></h1>
    <p>Explore exceptional UI, graphics and creative work from around the world. Find your next spark of inspiration.</p>
    <div className="hero-actions"><Link className="primary-btn" to="/gallery"><Eye size={17}/> Explore Gallery <ArrowRight size={17}/></Link><Link className="secondary-btn glass" to="/trending"><Play size={16} fill="currentColor"/> Explore Trending</Link></div>
    <div className="hero-note"><span className="pulse-dot"/> A world of creativity, in one place</div>
  </motion.div><div className="scroll-cue"><Mouse size={23}/><span>SCROLL DOWN</span><ArrowDown size={17}/></div></section>
  <section className="category-panel glass page-width"><SectionTitle icon={Sparkles} title="Browse Categories" link="/categories"/><div className="category-grid">{categories.map(c=><Link className="category-card" to="/categories" key={c.name}><img src={photo(c.image)} alt="" loading="lazy"/><span className="category-overlay"/><span className="category-label"><c.icon size={16}/>{c.name}</span></Link>)}</div></section>
  <section className="content-section page-width"><SectionTitle icon={Flame} title="Trending Designs" link="/trending"/><div className="design-grid">{designs.filter(d=>(d.title+d.category).toLowerCase().includes(query.toLowerCase())).slice(0,4).map(d=><DesignCard key={d.title} d={d}/>)}</div></section></>;
}
function Gallery({query}:{query:string}) {
 const [active,setActive]=useState('All');
 const filtered=useMemo(()=>designs.filter(d=>(active==='All'||d.category===active)&&(d.title+d.category+d.author).toLowerCase().includes(query.toLowerCase())),[active,query]);
 return <><PageIntro eyebrow="THE COLLECTION" title="Explore the Gallery" text="A curated collection of creative work, visual experiments and fresh ideas."/><section className="content-section page-width inner-page"><div className="filter-row">{['All',...categories.map(c=>c.name)].map(c=><button key={c} className={active===c?'filter-chip active':'filter-chip'} onClick={()=>setActive(c)}>{c}</button>)}</div><div className="section-heading"><h2>{active==='All'?'All designs':active}</h2><span className="result-count">{filtered.length} designs</span></div>{filtered.length?<div className="design-grid gallery-grid">{filtered.map(d=><DesignCard key={d.title} d={d}/>)}</div>:<div className="empty-state glass">No designs found. Try another search or category.</div>}</section></>;
}
function Categories() {
 return <><PageIntro eyebrow="FIND YOUR STYLE" title="Browse Categories" text="Explore different creative worlds, each with its own visual language."/><section className="category-page-grid page-width">{categories.map(c=><Link to="/gallery" className="category-feature glass" key={c.name}><img src={photo(c.image)} alt="" loading="lazy"/><div><span className="category-label-static"><c.icon size={17}/>{c.name}</span><p>{c.description}</p><span className="category-explore">Explore collection <ArrowRight size={15}/></span></div></Link>)}</section></>;
}
function Trending({query}:{query:string}) {
 const list=designs.filter(d=>(d.title+d.category+d.author).toLowerCase().includes(query.toLowerCase()));
 return <><PageIntro eyebrow="WHAT'S HOT" title="Trending Designs" text="Discover the visuals and ideas catching the creative world's attention."/><section className="content-section page-width inner-page"><div className="design-grid gallery-grid">{list.map(d=><DesignCard key={d.title} d={d}/>)}</div></section></>;
}
function PageIntro({eyebrow,title,text}:{eyebrow:string;title:string;text:string}) {
 return <section className="page-intro page-width"><div className="eyebrow glass"><Sparkles size={14}/>{eyebrow}</div><h1>{title}</h1><p>{text}</p></section>;
}
function About() {
 return <><PageIntro eyebrow="OUR STORY" title="A space for inspiration." text="DesignVault brings inspiring visual work into one place, helping curious minds discover new styles, ideas and creative directions."/><section className="info-panel glass page-width"><Sparkles size={30}/><h2>Good design sparks new ideas.</h2><p>We are building a visual discovery space for website interfaces, graphic design, app concepts, anime-inspired artwork, logos and atmospheric backgrounds. Browse freely, save ideas for later and let great work lead you somewhere unexpected.</p><Link className="primary-btn" to="/gallery">Discover the gallery <ArrowRight size={16}/></Link></section></>;
}
function Contact() {
 const [sent,setSent]=useState(false);
 return <><PageIntro eyebrow="SAY HELLO" title="Let's connect." text="Have a question, suggestion or a creative collection to share? Send a note."/><section className="contact-panel glass page-width"><form onSubmit={e=>{e.preventDefault();setSent(true);}}><label>Your name<input required placeholder="Enter your name"/></label><label>Email address<input required type="email" placeholder="you@example.com"/></label><label>Message<textarea required rows={5} placeholder="Write your message..."/></label><button className="primary-btn" type="submit">Send message <ArrowRight size={16}/></button>{sent&&<p className="form-success">Thanks! The contact form is currently a front-end demo and is not connected to email yet.</p>}</form></section></>;
}
function Footer() {
 return <footer className="footer glass page-width"><Link className="brand" to="/"><span className="brand-mark">V</span><span>Design<span className="brand-accent">Vault</span></span></Link><p>A curated space for creative inspiration.</p><span>© 2026 DesignVault</span></footer>;
}
function RoutedApp() {
 const location=useLocation(); const [query,setQuery]=useState('');
 const video=pageVideos[location.pathname]??pageVideos['/'];
 return <main className="app"><video key={video} className="fixed-video" autoPlay muted loop playsInline><source src={video} type="video/mp4"/></video><div className="video-shade"/><div className="ambient"/>
  <Header query={query} setQuery={setQuery}/><Routes>
   <Route path="/" element={<Home query={query}/>}/><Route path="/gallery" element={<Gallery query={query}/>}/><Route path="/categories" element={<Categories/>}/><Route path="/trending" element={<Trending query={query}/>}/><Route path="/about" element={<About/>}/><Route path="/contact" element={<Contact/>}/><Route path="*" element={<PageIntro eyebrow="404 — NOT FOUND" title="This page wandered off." text="The page you are looking for does not exist."/>}/>
  </Routes><Footer/>
 </main>;
}
export default function App() { return <BrowserRouter><RoutedApp/></BrowserRouter>; }
