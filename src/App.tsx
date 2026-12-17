import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, Crown, Download, Eye, Flame, Grid2X2, Image as ImageIcon, Laptop, LogOut, Mail, Menu, Mouse, Palette, Play, Search, ShieldCheck, Sparkles, UserRound, X } from 'lucide-react';
import { isSupabaseConfigured, publicPreviewUrl, supabase } from './lib/supabase';
import type { Category, Design } from './lib/supabase';

const demoCategories = [
  { id: 'c1', name: 'Website UI', slug: 'website-ui', description: 'Landing pages, portfolios and web experiences.', image_path: null, display_order: 1, is_active: true },
  { id: 'c2', name: 'Mobile App UI', slug: 'mobile-app-ui', description: 'Mobile interfaces and product concepts.', image_path: null, display_order: 2, is_active: true },
  { id: 'c3', name: 'Graphic Design', slug: 'graphic-design', description: 'Posters, compositions and visual identities.', image_path: null, display_order: 3, is_active: true },
  { id: 'c4', name: '3D Art', slug: '3d-art', description: 'Three-dimensional scenes and visual experiments.', image_path: null, display_order: 4, is_active: true },
  { id: 'c5', name: 'Illustrations', slug: 'illustrations', description: 'Illustration and visual storytelling.', image_path: null, display_order: 5, is_active: true },
  { id: 'c6', name: 'Backgrounds', slug: 'backgrounds', description: 'Atmospheric scenes and wallpapers.', image_path: null, display_order: 6, is_active: true },
  { id: 'c7', name: 'Logos & Branding', slug: 'logos-branding', description: 'Marks, symbols and visual identities.', image_path: null, display_order: 7, is_active: true },
  { id: 'c8', name: 'Typography', slug: 'typography', description: 'Type-led compositions and lettering.', image_path: null, display_order: 8, is_active: true },
] as Category[];

const demoDesigns = [
  { id: 'demo-1', title: 'Electric Dreams', slug: 'electric-dreams', description: 'A cinematic digital art direction study with luminous color and atmospheric depth.', category_id: 'c5', preview_path: null, download_path: null, source_url: null, tags: ['cinematic', 'neon', 'concept'], access_tier: 'free', is_featured: true, is_trending: true, status: 'published', created_at: new Date().toISOString(), categories: { name: 'Illustrations', slug: 'illustrations' }, demoImage: 'photo-1519608487953-e999c86e7455' },
  { id: 'demo-2', title: 'Neon Metropolis', slug: 'neon-metropolis', description: 'A futuristic city visual study for bold digital experiences.', category_id: 'c1', preview_path: null, download_path: null, source_url: null, tags: ['city', 'dark', 'future'], access_tier: 'free', is_featured: true, is_trending: true, status: 'published', created_at: new Date().toISOString(), categories: { name: 'Website UI', slug: 'website-ui' }, demoImage: 'photo-1519608487953-e999c86e7455' },
  { id: 'demo-3', title: 'Cloud Kingdom', slug: 'cloud-kingdom', description: 'Soft natural landscapes with a dreamy, editorial art direction.', category_id: 'c6', preview_path: null, download_path: null, source_url: null, tags: ['landscape', 'nature', 'dreamy'], access_tier: 'free', is_featured: false, is_trending: true, status: 'published', created_at: new Date().toISOString(), categories: { name: 'Backgrounds', slug: 'backgrounds' }, demoImage: 'photo-1470770841072-f978cf4d019e' },
  { id: 'demo-4', title: 'Crimson Ronin', slug: 'crimson-ronin', description: 'A dramatic character concept with a strong silhouette and rich atmosphere.', category_id: 'c5', preview_path: null, download_path: null, source_url: null, tags: ['character', 'anime', 'art'], access_tier: 'premium', is_featured: false, is_trending: true, status: 'published', created_at: new Date().toISOString(), categories: { name: 'Illustrations', slug: 'illustrations' }, demoImage: 'photo-1518709268805-4e9042af9f23' },
  { id: 'demo-5', title: 'Minimal Objects', slug: 'minimal-objects', description: 'A clean geometric composition exploring shape, light and material.', category_id: 'c3', preview_path: null, download_path: null, source_url: null, tags: ['minimal', '3d', 'geometry'], access_tier: 'free', is_featured: false, is_trending: false, status: 'published', created_at: new Date().toISOString(), categories: { name: 'Graphic Design', slug: 'graphic-design' }, demoImage: 'photo-1550745165-9bc0b252726f' },
  { id: 'demo-6', title: 'Aurora Interface', slug: 'aurora-interface', description: 'A modern interface concept built around clarity and soft visual contrast.', category_id: 'c2', preview_path: null, download_path: null, source_url: null, tags: ['interface', 'app', 'ui'], access_tier: 'premium', is_featured: true, is_trending: false, status: 'published', created_at: new Date().toISOString(), categories: { name: 'Mobile App UI', slug: 'mobile-app-ui' }, demoImage: 'photo-1550745165-9bc0b252726f' },
] as unknown as (Design & { demoImage?: string })[];

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;
const imageFor = (d: Design & { demoImage?: string }) => publicPreviewUrl(d.preview_path) || (d.demoImage ? photo(d.demoImage) : photo('photo-1557683316-973673baf926'));
const detailBackgrounds: Record<string, string> = {
  'electric-dreams': 'https://files.catbox.moe/to0of5.jpg',
  'neon-metropolis': 'https://files.catbox.moe/8gog0g.jpg',
  'cloud-kingdom': 'https://files.catbox.moe/4hzrxa.jpg',
  'crimson-ronin': 'https://files.catbox.moe/5hr6yt.jpg',
  'minimal-objects': 'https://files.catbox.moe/3urhjs.jpg',
  'aurora-interface': 'https://files.catbox.moe/q1j8v8.jpg',
};
const pageVideos: Record<string, string> = {
  '/': '/videos/home.mp4', '/gallery': '/videos/gallery.mp4', '/categories': '/videos/categories.mp4',
  '/trending': '/videos/trending.mp4', '/about': '/videos/about.mp4', '/contact': '/videos/contact.mp4',
  '/login': '/videos/login-background.mp4', '/signup': '/videos/login-background.mp4', '/admin/login': '/videos/login-background.mp4',
};
const navItems = [
  { to: '/', label: 'Home', icon: Grid2X2 }, { to: '/gallery', label: 'Gallery', icon: ImageIcon },
  { to: '/categories', label: 'Categories', icon: ChevronDown }, { to: '/trending', label: 'Trending', icon: Flame },
  { to: '/about', label: 'About', icon: UserRound }, { to: '/contact', label: 'Contact', icon: Mail },
];

function Header({ query, setQuery, userEmail, onSignOut }: { query: string; setQuery: (v: string) => void; userEmail?: string; onSignOut: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  return <header className="topbar glass">
    <Link className="brand" to="/"><span className="brand-mark">V</span><span>Design<span className="brand-accent">Vault</span></span></Link>
    <nav className={menuOpen ? 'nav open' : 'nav'}>{navItems.map(({ to, label, icon: Icon }) => <NavLink key={to} end={to === '/'} to={to} onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}><Icon size={16} />{label}</NavLink>)}</nav>
    <div className="nav-actions">
      <label className={searchOpen ? 'search glass search-open' : 'search glass'}><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search designs..." onFocus={() => setSearchOpen(true)} onBlur={() => setSearchOpen(false)} /></label>
      {userEmail ? <><Link className="account-pill glass" to="/account"><UserRound size={15} /> My account</Link><button className="icon-btn glass" aria-label="Sign out" onClick={onSignOut}><LogOut size={17} /></button></> : null}
      <button className="icon-btn mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
    </div>
  </header>;
}

function SectionTitle({ icon: Icon, title, link }: { icon: typeof Flame; title: string; link?: string }) {
  return <div className="section-heading"><div><span className="section-icon"><Icon size={16} /></span><h2>{title}</h2></div>{link && <Link to={link}>View all <ArrowRight size={15} /></Link>}</div>;
}

function DesignCard({ design }: { design: Design & { demoImage?: string } }) {
  return <motion.article className="design-card glass" whileHover={{ y: -6 }} transition={{ duration: .2 }}>
    <Link to={`/design/${design.slug}`} className="design-image">
      <img src={imageFor(design)} alt={design.title} loading="lazy" />
      <span className="image-tag">{design.access_tier === 'premium' ? <><Crown size={11} /> Premium</> : design.is_trending ? 'Trending' : 'Free download'}</span>
      <span className="card-view"><Eye size={14} /> View design</span>
    </Link>
    <div className="design-meta"><div><h3><Link to={`/design/${design.slug}`}>{design.title}</Link></h3><p>{design.categories?.name || 'Creative collection'}</p></div><span className="design-category">{design.access_tier === 'premium' ? 'PRO' : 'FREE'}</span></div>
  </motion.article>;
}

function PageIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return <section className="page-intro page-width"><div className="eyebrow glass"><Sparkles size={14} />{eyebrow}</div><h1>{title}</h1><p>{text}</p></section>;
}

function Home({ designs, categories, query }: { designs: (Design & { demoImage?: string })[]; categories: Category[]; query: string }) {
  const filtered = designs.filter(d => (d.title + d.description + (d.categories?.name || '')).toLowerCase().includes(query.toLowerCase()));
  const featured = filtered.filter(d => d.is_featured).slice(0, 4);
  const trending = filtered.filter(d => d.is_trending).slice(0, 4);
  return <>
    <section className="hero page-width"><motion.div className="hero-copy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }}>
      <div className="eyebrow glass"><Sparkles size={14} /> THE CREATIVE DISCOVERY SPACE</div>
      <h1>Find your next<br /><span>creative spark.</span></h1>
      <p>Explore standout website interfaces, digital art, illustrations and visual ideas. Curated inspiration, ready when you are.</p>
      <div className="hero-actions"><Link className="primary-btn" to="/gallery"><Eye size={17} /> Explore the gallery <ArrowRight size={17} /></Link><Link className="secondary-btn glass" to="/trending"><Play size={16} fill="currentColor" /> What's trending</Link></div>
      <div className="hero-note"><span className="pulse-dot" /> Fresh visual inspiration, all in one place</div>
    </motion.div><div className="hero-side-note"><span>01</span><span>DISCOVER</span><span className="hero-side-line" /><span>CREATE SOMETHING NEW</span></div><div className="scroll-cue"><Mouse size={22} /><span>SCROLL TO EXPLORE</span><ArrowDown size={16} /></div></section>
    <section className="category-panel glass page-width"><SectionTitle icon={Sparkles} title="Explore by category" link="/categories" /><div className="category-grid">{categories.slice(0, 6).map((c, i) => <Link className="category-card" to={`/gallery?category=${c.slug}`} key={c.id}><img src={c.image_path && supabase ? supabase.storage.from('design-previews').getPublicUrl(c.image_path).data.publicUrl : photo(['photo-1460925895917-afdab827c52f','photo-1512941937669-90a1b58e7e9c','photo-1541701494587-cb58502866ab','photo-1550745165-9bc0b252726f','photo-1513364776144-60967b0f800f','photo-1500530855697-b586d89ba3ee'][i % 6])} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = photo('photo-1513364776144-60967b0f800f'); }} alt="" loading="lazy" /><span className="category-overlay" /><span className="category-label">{c.name}</span></Link>)}</div></section>
    {featured.length > 0 && <section className="content-section page-width"><SectionTitle icon={Sparkles} title="Editor's picks" link="/gallery" /><div className="design-grid">{featured.map(d => <DesignCard key={d.id} design={d} />)}</div></section>}
    <section className="content-section page-width"><SectionTitle icon={Flame} title="Trending right now" link="/trending" /><div className="design-grid">{(trending.length ? trending : filtered).slice(0, 4).map(d => <DesignCard key={d.id} design={d} />)}</div></section>
    <section className="membership-strip page-width glass"><div><span className="eyebrow"><Crown size={13} /> GO FURTHER</span><h2>More inspiration. Fewer limits.</h2><p>Explore free downloads or unlock the full collection with a membership.</p></div><Link className="primary-btn" to="/plans">Explore membership <ArrowRight size={16} /></Link></section>
  </>;
}

function Gallery({ designs, query }: { designs: (Design & { demoImage?: string })[]; query: string }) {
  const [active, setActive] = useState('All');
  const [searchParams] = useSearchParams();
  useEffect(() => { const category = searchParams.get('category'); if (category) setActive(category); }, [searchParams]);
  const categories = ['All', ...Array.from(new Set(designs.map(d => d.categories?.slug || 'other')))];
  const filtered = useMemo(() => designs.filter(d => (active === 'All' || d.categories?.slug === active) && (d.title + d.description + (d.categories?.name || '') + d.tags.join(' ')).toLowerCase().includes(query.toLowerCase())), [designs, active, query]);
  return <><PageIntro eyebrow="THE COLLECTION" title="Explore the gallery." text="A considered collection of creative work, visual experiments and fresh ideas." /><section className="content-section page-width inner-page"><div className="filter-row">{categories.map(c => <button key={c} className={active === c ? 'filter-chip active' : 'filter-chip'} onClick={() => setActive(c)}>{c === 'All' ? 'All designs' : c.replace(/-/g, ' ')}</button>)}</div><div className="section-heading"><h2>{active === 'All' ? 'All designs' : active.replace(/-/g, ' ')}</h2><span className="result-count">{filtered.length} results</span></div>{filtered.length ? <div className="design-grid gallery-grid">{filtered.map(d => <DesignCard key={d.id} design={d} />)}</div> : <div className="empty-state glass">No designs match this search yet. Try another keyword or category.</div>}</section></>;
}

function Categories({ categories }: { categories: Category[] }) {
  return <><PageIntro eyebrow="FIND YOUR STYLE" title="Browse categories." text="Explore creative worlds, each with its own visual language and point of view." /><section className="category-page-grid page-width">{categories.map((c, i) => <Link to={`/gallery?category=${c.slug}`} className="category-feature glass" key={c.id}><img src={c.image_path && supabase ? supabase.storage.from('design-previews').getPublicUrl(c.image_path).data.publicUrl : photo(['photo-1460925895917-afdab827c52f','photo-1512941937669-90a1b58e7e9c','photo-1541701494587-cb58502866ab','photo-1550745165-9bc0b252726f','photo-1513364776144-60967b0f800f','photo-1500530855697-b586d89ba3ee','photo-1626785774573-4b799315345d','photo-1498050108023-c5249f4df085'][i % 8])} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = photo('photo-1513364776144-60967b0f800f'); }} alt="" loading="lazy" /><div><span className="category-label-static">{c.name}</span><p>{c.description}</p><span className="category-explore">Explore collection <ArrowRight size={15} /></span></div></Link>)}</section></>;
}

function Trending({ designs }: { designs: (Design & { demoImage?: string })[] }) {
  const trending = designs.filter(d => d.is_trending);
  return <><PageIntro eyebrow="WHAT'S GETTING ATTENTION" title="Trending designs." text="A rotating selection of visual ideas and creative work worth a closer look." /><section className="content-section page-width inner-page"><div className="design-grid gallery-grid">{(trending.length ? trending : designs).map(d => <DesignCard key={d.id} design={d} />)}</div></section></>;
}

function DesignDetail({ designs, userId }: { designs: (Design & { demoImage?: string })[]; userId?: string }) {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const design = designs.find(d => d.slug === slug);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  if (!design) return <><PageIntro eyebrow="NOT FOUND" title="This design isn't here." text="It may have moved, or it may not have been published yet." /><div className="page-width"><Link to="/gallery" className="secondary-btn glass"><ArrowLeft size={16} /> Back to gallery</Link></div></>;
  const handleDownload = async () => {
    if (!supabase || design.id.startsWith('demo-')) {
      setMessage('Downloads will be available when the first original design files are added.');
      return;
    }
    setBusy(true); setMessage('');
    try {
      const { data, error } = await supabase.functions.invoke('request-design-download', { body: { designId: design.id } });
      if (error) {
        const response = (error as { context?: Response }).context;
        const payload = response ? await response.clone().json().catch(() => null) as { error?: string; message?: string } | null : null;
        if (payload?.error === 'login_required') { navigate('/login?reason=guest-limit&next=' + encodeURIComponent('/design/' + design.slug)); return; }
        if (payload?.error === 'free_limit_reached' || payload?.error === 'subscription_required') { navigate('/plans'); return; }
        throw new Error(payload?.message || error.message);
      }
      if (data?.error === 'login_required') { navigate('/login?reason=guest-limit&next=' + encodeURIComponent('/design/' + design.slug)); return; }
      if (data?.error === 'free_limit_reached' || data?.error === 'subscription_required') { navigate('/plans'); return; }
      if (!data?.url) throw new Error('The download could not be prepared.');
      window.location.assign(data.url);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Download failed. Please try again.');
    } finally { setBusy(false); }
  };
  return <><section className="detail-top page-width"><Link to="/gallery" className="back-link"><ArrowLeft size={15} /> Back to gallery</Link><div className="detail-layout"><div className="detail-art glass"><img src={imageFor(design)} alt={design.title} /></div><div className="detail-copy"><span className="eyebrow glass">{design.access_tier === 'premium' ? <><Crown size={13} /> PREMIUM COLLECTION</> : 'DESIGNVAULT COLLECTION'}</span><h1>{design.title}</h1><p className="detail-category">{design.categories?.name || 'Creative design'}</p><p className="detail-description">{design.description || 'A selected piece from the DesignVault creative collection.'}</p><div className="tag-list">{design.tags.map(tag => <span key={tag}>#{tag}</span>)}</div><button className="primary-btn download-action" onClick={handleDownload} disabled={busy}><Download size={17} />{busy ? 'Preparing download...' : 'Download design'}<ArrowRight size={16} /></button>{message && <p className="inline-message">{message}</p>}<p className="detail-note"><ShieldCheck size={14} /> Secure download access. Free and membership limits apply.</p></div></div></section></>;
}

function AuthPage({ adminOnly = false, initialMode = 'login', onAuthenticated }: { adminOnly?: boolean; initialMode?: 'login' | 'signup'; onAuthenticated: (role: string) => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>(adminOnly ? 'login' : initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/account';
  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (!supabase) { setMessage('Backend connection is not configured yet.'); return; }
    setBusy(true); setMessage('');
    try {
      if (mode === 'signup' && !adminOnly) {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: name } } });
        if (error) throw error;
        if (!data.session) { setMessage('Check your email to confirm your account, then sign in.'); setMode('login'); }
        else { onAuthenticated('member'); navigate(next); }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const { data: profile, error: profileError } = await supabase.from('profiles').select('role').eq('id', data.user.id).single();
        if (profileError) throw profileError;
        const role = profile?.role || 'member';
        if (adminOnly && role !== 'admin') { await supabase.auth.signOut(); throw new Error('This account does not have administrator access.'); }
        onAuthenticated(role); navigate(adminOnly ? '/admin' : next);
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to continue. Please try again.'); }
    finally { setBusy(false); }
  };
  return <section className="auth-wrap page-width"><div className="auth-card glass"><div className="auth-icon"><ShieldCheck size={22} /></div><span className="eyebrow">{adminOnly ? 'PRIVATE ADMIN AREA' : 'YOUR DESIGNVAULT ACCOUNT'}</span><h1>{adminOnly ? 'Administrator sign in' : mode === 'login' ? 'Welcome back.' : 'Create your account.'}</h1><p>{adminOnly ? 'This area is restricted to the DesignVault administrator.' : 'Sign in to manage your downloads and membership.'}</p><form onSubmit={submit}>{mode === 'signup' && !adminOnly && <label>Display name<input value={name} onChange={e => setName(e.target.value)} required placeholder="Your name" /></label>}<label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} required placeholder="At least 8 characters" /></label><button className="primary-btn" type="submit" disabled={busy}>{busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16} /></button></form>{message && <p className="inline-message">{message}</p>}{!adminOnly && <button className="text-action" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(''); }}>{mode === 'login' ? 'New here? Create a free account' : 'Already have an account? Sign in'}</button>}</div></section>;
}

function Account({ userId }: { userId: string }) {
  const [downloads, setDownloads] = useState(0);
  const [limit, setLimit] = useState(5);
  const [subscription, setSubscription] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    const start = new Date(); start.setUTCDate(1); start.setUTCHours(0, 0, 0, 0);
    Promise.all([
      supabase.from('download_events').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('downloaded_at', start.toISOString()),
      supabase.from('site_settings').select('value').eq('key', 'free_account_download_limit').maybeSingle(),
      supabase.from('subscriptions').select('id').eq('user_id', userId).eq('status', 'active').lte('starts_at', new Date().toISOString()).gt('ends_at', new Date().toISOString()).limit(1),
    ]).then(([d, s, sub]) => {
      setDownloads(d.count || 0);
      setLimit(Number((s.data?.value as { limit?: number } | null)?.limit ?? 5));
      setSubscription(Boolean(sub.data?.length));
    });
  }, [userId]);
  return <><PageIntro eyebrow="YOUR SPACE" title="Your account." text="Keep track of your downloads and membership access." /><section className="account-grid page-width"><div className="account-stat glass"><span>Downloads this month</span><strong>{downloads}</strong><small>{subscription ? 'Membership active — unlimited downloads' : `${Math.max(0, limit - downloads)} remaining on your free plan`}</small></div><div className="account-stat glass"><span>Membership</span><strong>{subscription ? 'Premium' : 'Free'}</strong><small>{subscription ? 'Your full collection access is active.' : 'Upgrade for full collection downloads.'}</small><Link to="/plans">View plans <ArrowRight size={14} /></Link></div><div className="account-stat glass"><span>Discover more</span><strong>DesignVault</strong><small>Explore the latest curated creative work.</small><Link to="/gallery">Browse gallery <ArrowRight size={14} /></Link></div></section></>;
}

function AdminDashboard({ designs, categories, onRefresh }: { designs: (Design & { demoImage?: string })[]; categories: Category[]; onRefresh: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [tier, setTier] = useState<'free' | 'premium'>('free');
  const [tags, setTags] = useState('');
  const [preview, setPreview] = useState<File | null>(null);
  const [download, setDownload] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [freeLimit, setFreeLimit] = useState('5');
  const [savingLimit, setSavingLimit] = useState(false);
  useEffect(() => {
    if (categories.length && !categories.some(c => c.id === categoryId)) setCategoryId(categories[0].id);
  }, [categories, categoryId]);
  useEffect(() => {
    if (supabase) supabase.from('site_settings').select('value').eq('key', 'free_account_download_limit').maybeSingle()
      .then(({ data }) => setFreeLimit(String((data?.value as { limit?: number } | null)?.limit ?? 5)));
  }, []);
  const saveLimit = async () => {
    if (!supabase) return;
    const parsed = Number(freeLimit);
    if (!Number.isInteger(parsed) || parsed < 0) { setMessage('Enter a valid whole-number limit.'); return; }
    setSavingLimit(true);
    const { error } = await supabase.from('site_settings').upsert({ key: 'free_account_download_limit', value: { limit: parsed } });
    setSavingLimit(false);
    setMessage(error ? error.message : 'Free account limit updated.');
  };
  const createDesign = async (e: FormEvent) => {
    e.preventDefault(); if (!supabase || !preview || !download) { setMessage('Select both a preview image and a downloadable file.'); return; }
    setBusy(true); setMessage('');
    try {
      const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString().slice(-5);
      const previewPath = `${slug}/${preview.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
      const downloadPath = `${slug}/${download.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
      const [p, d] = await Promise.all([
        supabase.storage.from('design-previews').upload(previewPath, preview, { upsert: false }),
        supabase.storage.from('design-downloads').upload(downloadPath, download, { upsert: false }),
      ]);
      if (p.error) throw p.error; if (d.error) throw d.error;
      const { error } = await supabase.from('designs').insert({ title, slug, description, category_id: categoryId || null, preview_path: previewPath, download_path: downloadPath, access_tier: tier, tags: tags.split(',').map(t => t.trim()).filter(Boolean), status: 'published', is_featured: false, is_trending: false });
      if (error) throw error;
      setTitle(''); setDescription(''); setTags(''); setPreview(null); setDownload(null); setMessage('Design published successfully.'); onRefresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to publish design.'); }
    finally { setBusy(false); }
  };
  const removeDesign = async (id: string) => {
    if (!supabase || !window.confirm('Delete this design? The record will be removed.')) return;
    const { error } = await supabase.from('designs').delete().eq('id', id);
    if (error) setMessage(error.message); else { setMessage('Design deleted.'); onRefresh(); }
  };
  return <div className="admin-page-bg"><PageIntro eyebrow="CONTENT CONTROL" title="Admin dashboard." text="Publish and maintain the creative library. Only administrator accounts can access these tools." /><section className="admin-layout page-width"><div className="admin-form-panel glass"><div className="admin-settings"><div><strong>Free account download limit</strong><small>Monthly downloads allowed after sign in.</small></div><div className="admin-limit-control"><input type="number" min="0" step="1" value={freeLimit} onChange={e => setFreeLimit(e.target.value)} /><button className="secondary-btn glass" type="button" onClick={saveLimit} disabled={savingLimit}>{savingLimit ? 'Saving...' : 'Save limit'}</button></div></div><div className="section-heading"><h2>Publish a new design</h2><span className="admin-lock"><ShieldCheck size={14} /> Admin only</span></div><form onSubmit={createDesign}><label>Design title<input value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g. Aurora Landing Page" /></label><label>Description<textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Describe this design..." /></label><div className="admin-form-row"><label>Category<select value={categoryId} onChange={e => setCategoryId(e.target.value)}>{categories.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label>Access<select value={tier} onChange={e => setTier(e.target.value as 'free' | 'premium')}><option value="free">Free</option><option value="premium">Premium</option></select></label></div><label>Tags <small>Comma separated</small><input value={tags} onChange={e => setTags(e.target.value)} placeholder="minimal, landing page, dark" /></label><label>Preview image<input type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={e => setPreview(e.target.files?.[0] || null)} required /></label><label>Download file<input type="file" onChange={e => setDownload(e.target.files?.[0] || null)} required /></label><button className="primary-btn" type="submit" disabled={busy}>{busy ? 'Publishing...' : 'Publish design'} <ArrowRight size={16} /></button></form>{message && <p className="inline-message">{message}</p>}</div><div className="admin-list-panel glass"><div className="section-heading"><h2>Published designs</h2><span className="result-count">{designs.length} total</span></div>{designs.map(d => <div className="admin-design-row" key={d.id}><img src={imageFor(d)} alt="" /><div><strong>{d.title}</strong><small>{d.categories?.name || 'Uncategorised'} · {d.access_tier}</small></div><button className="icon-btn" aria-label={`Delete ${d.title}`} onClick={() => removeDesign(d.id)}><X size={16} /></button></div>)}</div></section></div>;
}

function Plans() {
  const [plans, setPlans] = useState<{ id: string; name: string; description: string; price_inr: number; duration_days: number; is_unlimited: boolean; download_limit: number | null }[]>([]);
  useEffect(() => { if (supabase) supabase.from('subscription_plans').select('*').eq('is_active', true).order('display_order').then(({ data }) => setPlans(data || [])); }, []);
  return <><PageIntro eyebrow="MEMBERSHIP" title="Unlock the full collection." text="Choose a plan to remove download limits and access premium designs." /><section className="plans-grid page-width">{plans.length ? plans.map(plan => <article className="plan-card glass" key={plan.id}><span className="eyebrow"><Crown size={13} /> MEMBERSHIP</span><h2>{plan.name}</h2><p>{plan.description}</p><strong>₹{plan.price_inr}<small> / {plan.duration_days} days</small></strong><ul><li><Check size={15} /> {plan.is_unlimited ? 'Unlimited downloads' : `${plan.download_limit ?? 0} downloads`}</li><li><Check size={15} /> Premium design access</li></ul><p className="plan-footnote">Subscription activation will be available once the payment method is configured.</p></article>) : <div className="empty-state glass">Membership plans will appear here once the administrator adds them.</div>}</section></>;
}

function About() {
  return <><PageIntro eyebrow="OUR STORY" title="A space for inspiration." text="DesignVault brings inspiring visual work into one place, helping curious minds discover new styles, ideas and creative directions." /><section className="info-panel glass page-width"><Sparkles size={30} /><h2>Good design sparks new ideas.</h2><p>We are building a visual discovery space for website interfaces, mobile products, graphic design, 3D art, illustrations, logos and atmospheric backgrounds. Browse freely, find your next reference and let great work lead you somewhere unexpected.</p><Link className="primary-btn" to="/gallery">Discover the gallery <ArrowRight size={16} /></Link></section></>;
}

function Contact() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supabase) { setMessage('Backend connection is not configured yet.'); return; }
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    setMessage('');
    try {
      const { data, error } = await supabase.functions.invoke('submit-contact-message', {
        body: {
          name: String(form.get('name') || ''),
          email: String(form.get('email') || ''),
          message: String(form.get('message') || ''),
        },
      });
      if (error) {
        const response = (error as { context?: Response }).context;
        const payload = response ? await response.clone().json().catch(() => null) as { message?: string } | null : null;
        throw new Error(payload?.message || error.message);
      }
      if (data?.error) throw new Error(data.message || 'Unable to send your message.');
      setSent(true);
      formElement.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to send your message. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  return <><PageIntro eyebrow="SAY HELLO" title="Let's connect." text="Have a question, suggestion or a creative collection to share? Send a note." /><section className="contact-panel glass page-width"><form onSubmit={submit}><label>Your name<input name="name" required minLength={2} placeholder="Enter your name" /></label><label>Email address<input name="email" type="email" required placeholder="you@example.com" /></label><label>Message<textarea name="message" required minLength={10} rows={5} placeholder="Write your message..." /></label><button className="primary-btn" type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send message'} <ArrowRight size={16} /></button>{sent && <p className="form-success">Thanks! Your message has been sent.</p>}{message && <p className="inline-message">{message}</p>}</form></section></>;
}

function Footer() {
  return <footer className="footer glass page-width"><Link className="brand" to="/"><span className="brand-mark">V</span><span>Design<span className="brand-accent">Vault</span></span></Link><p>A considered space for creative inspiration.</p><span>© 2026 DesignVault</span></footer>;
}

function RoutedApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [designs, setDesigns] = useState<(Design & { demoImage?: string })[]>(demoDesigns);
  const [categories, setCategories] = useState<Category[]>(demoCategories);
  const [session, setSession] = useState<{ user: { id: string; email?: string } } | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const video = pageVideos[location.pathname] ?? '';
  const detailBackground = location.pathname.startsWith('/design/') ? detailBackgrounds[location.pathname.split('/').pop() || ''] : undefined;
  const loadContent = async () => {
    if (!supabase) return;
    const [designResult, categoryResult] = await Promise.all([
      supabase.from('designs').select('*, categories(name, slug)').eq('status', 'published').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').eq('is_active', true).order('display_order'),
    ]);
    if (!designResult.error && designResult.data?.length) setDesigns(designResult.data as (Design & { demoImage?: string })[]);
    if (!categoryResult.error && categoryResult.data?.length) setCategories(categoryResult.data as Category[]);
  };
  useEffect(() => { void loadContent(); }, []);
  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return; }
    let active = true;
    let authInitialized = false;
    const loadProfile = async (userId: string) => {
      const { data, error } = await supabase!.from('profiles').select('role').eq('id', userId).maybeSingle();
      if (active && !error) setRole(data?.role || 'member');
    };

    // Subscribe before reading the persisted session. This prevents a slower
    // getSession() response from overwriting a newer SIGNED_IN/SIGNED_OUT event.
    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => {
      if (!active) return;
      authInitialized = true;
      const current = next ? { user: { id: next.user.id, email: next.user.email } } : null;
      setSession(current);
      setAuthLoading(false);

      if (!current) {
        setRole(null);
      } else if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
        // Defer Supabase profile I/O until after the auth callback has returned.
        setTimeout(() => { if (active) void loadProfile(current.user.id); }, 0);
      }
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active || authInitialized) return;
      if (error) {
        setSession(null);
        setRole(null);
      } else {
        const current = data.session ? { user: { id: data.session.user.id, email: data.session.user.email } } : null;
        setSession(current);
        if (current) void loadProfile(current.user.id);
        else setRole(null);
      }
      setAuthLoading(false);
    }).catch(() => {
      if (!active || authInitialized) return;
      setSession(null);
      setRole(null);
      setAuthLoading(false);
    });

    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);
  useEffect(() => { setVideoFailed(false); }, [video]);
  const signOut = async () => { if (supabase) await supabase.auth.signOut(); setSession(null); setRole(null); navigate('/'); };
  const authenticated = (nextRole: string) => setRole(nextRole);
  const needsAdmin = location.pathname.startsWith('/admin') && location.pathname !== '/admin/login';
  return <main className="app">
    {detailBackground ? <div className="detail-background" style={{ backgroundImage: `url("${detailBackground}")` }} /> : video && !videoFailed && <video key={video} className="fixed-video" autoPlay muted loop playsInline onError={() => setVideoFailed(true)}><source src={video} type="video/mp4" /></video>}
    <div className="video-shade" /><div className="ambient" />
    <Header query={query} setQuery={setQuery} userEmail={session?.user.email} onSignOut={signOut} />
    <Routes>
      <Route path="/" element={<Home designs={designs} categories={categories} query={query} />} />
      <Route path="/gallery" element={<Gallery designs={designs} query={query} />} />
      <Route path="/categories" element={<Categories categories={categories} />} />
      <Route path="/trending" element={<Trending designs={designs.filter(d => (d.title + d.description).toLowerCase().includes(query.toLowerCase()))} />} />
      <Route path="/design/:slug" element={<DesignDetail designs={designs} userId={session?.user.id} />} />
      <Route path="/plans" element={<Plans />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<AuthPage onAuthenticated={authenticated} />} />
      <Route path="/signup" element={<AuthPage initialMode="signup" onAuthenticated={authenticated} />} />
      <Route path="/admin/login" element={<AuthPage adminOnly onAuthenticated={authenticated} />} />
      <Route path="/account" element={authLoading ? <PageIntro eyebrow="YOUR SPACE" title="Restoring your session..." text="Please wait while we check your account." /> : session ? <Account userId={session.user.id} /> : <Navigate to="/login" replace />} />
      <Route path="/admin" element={authLoading ? <PageIntro eyebrow="SECURE AREA" title="Checking access..." text="Please wait." /> : role === 'admin' ? <AdminDashboard designs={designs} categories={categories} onRefresh={loadContent} /> : <Navigate to="/admin/login" replace />} />
      <Route path="*" element={<PageIntro eyebrow="404 — NOT FOUND" title="This page wandered off." text="The page you are looking for does not exist." />} />
    </Routes>
    {!needsAdmin && <Footer />}
    {!isSupabaseConfigured && <div className="dev-notice">Preview mode · Supabase environment keys are not configured yet</div>}
  </main>;
}

export default function App() { return <BrowserRouter><RoutedApp /></BrowserRouter>; }
