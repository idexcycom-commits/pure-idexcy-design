import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarDays, Loader2 } from "lucide-react";

type BlogSection = { id?: number; heading?: string; content?: string; section_order?: number };
type BlogImage = { id?: number; image_url: string; alt_text?: string; image_order?: number };
type BlogTag = { id?: number; name: string; slug?: string };
type Blog = {
  id: number | string;
  title: string;
  slug: string;
  short_description?: string;
  featured_image_url?: string;
  meta_title?: string;
  meta_description?: string;
  author_name?: string;
  status?: string;
  published_at?: string | null;
  created_at?: string;
  sections?: BlogSection[];
  images?: BlogImage[];
  tags?: BlogTag[];
};

const BLOG_API_URL = "https://d1-server.idexcy-com.workers.dev/api/blogs";

const unwrapBlogs = (payload: any): Blog[] => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.blogs)) return payload.blogs;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const formatDate = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
};

const setMeta = (name: string, content: string, property = false) => {
  if (!content) return;
  const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(property ? "property" : "name", name);
    document.head.appendChild(element);
  }
  element.content = content;
};

const setLink = (rel: string, href: string) => { let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`); if (!el) { el = document.createElement("link"); el.rel = rel; document.head.appendChild(el); } el.href = href; };

const setStructuredData = (data: Record<string, unknown>) => { const id = "idexcy-blog-structured-data"; let el = document.getElementById(id) as HTMLScriptElement | null; if (!el) { el = document.createElement("script"); el.id = id; el.type = "application/ld+json"; document.head.appendChild(el); } el.textContent = JSON.stringify(data); };

const BlogPage = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(slug ? `${BLOG_API_URL}/${encodeURIComponent(slug)}` : BLOG_API_URL, {
          headers: { Accept: "application/json" },
        });
        const text = await response.text();
        let payload: any = {};
        try { payload = text ? JSON.parse(text) : {}; } catch { throw new Error(`Invalid server response (${response.status})`); }
        if (!response.ok || payload?.success === false) throw new Error(payload?.message || payload?.error || `Blog request failed (${response.status})`);
        if (cancelled) return;
        if (slug) setBlog(payload?.blog ?? payload?.data ?? null);
        else setBlogs(unwrapBlogs(payload).filter(item => item.status === "published" || !item.status));
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unable to load blogs");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    if (slug && blog) {
      const seoTitle = blog.meta_title || `${blog.title} | IDEXCY Blog`;
      const seoDescription = blog.meta_description || blog.short_description || "Read the latest from IDEXCY.";
      const canonicalUrl = `https://idexcy.com/blog/${blog.slug}`;
      const keywords = Array.from(new Set([
        blog.title,
        ...(blog.tags || []).map((tag) => tag.name),
        "IDEXCY",
        "chocolate",
        "cacao"
      ])).join(", ");

      document.title = seoTitle;
      setMeta("description", seoDescription);
      setMeta("keywords", keywords);
      setMeta("robots", "index, follow, max-image-preview:large");
      setLink("canonical", canonicalUrl);
      setMeta("og:title", seoTitle, true);
      setMeta("og:description", seoDescription, true);
      setMeta("og:url", canonicalUrl, true);
      const imageUrl = blog.featured_image_url || "https://idexcy.com/og-image.png";
      setMeta("og:image", imageUrl, true);
      setMeta("og:type", "article", true);
      setMeta("twitter:card", "summary_large_image");
      setMeta("twitter:title", seoTitle);
      setMeta("twitter:description", seoDescription);
      setMeta("twitter:image", imageUrl);
      setStructuredData({ "@context": "https://schema.org", "@type": "BlogPosting", headline: blog.title, description: seoDescription, image: imageUrl, url: canonicalUrl, datePublished: blog.published_at || blog.created_at, author: { "@type": "Person", name: blog.author_name || "IDEXCY" }, publisher: { "@type": "Organization", name: "IDEXCY", url: "https://idexcy.com" }, keywords: (blog.tags || []).map(tag => tag.name).join(", ") });
    } else {
      document.title = "IDEXCY Blog | Chocolate, Cacao & Wellness";
      setMeta("description", "Explore IDEXCY articles about dark chocolate, cacao, monk fruit, ingredients and thoughtful food choices.");
      setMeta("keywords", "IDEXCY blog, chocolate, dark chocolate, cacao, monk fruit, wellness, better ingredients");
      setMeta("robots", "index, follow");
      setLink("canonical", "https://idexcy.com/blog");
      setMeta("og:title", "IDEXCY Blog", true);
      setMeta("og:description", "Explore the latest from IDEXCY.", true);
      setMeta("og:url", "https://idexcy.com/blog", true);
    }
  }, [slug, blog]);

  if (loading) return <main className="min-h-[70vh] pt-28 px-6 flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></main>;

  if (error) return <main className="min-h-[70vh] pt-28 px-6"><div className="max-w-3xl mx-auto py-20 text-center"><div className="divider-gold mx-auto mb-8" /><h1 className="text-4xl font-serif mb-4">The Blog</h1><p className="text-muted-foreground">{error}</p><Link to="/blog" className="inline-flex mt-8 text-primary text-sm uppercase tracking-[0.15em]">Back to Blog</Link></div></main>;

  if (slug) {
    if (!blog) return <main className="min-h-[70vh] pt-28 px-6"><div className="max-w-3xl mx-auto py-20 text-center"><h1 className="text-4xl font-serif mb-4">Article not found</h1><Link to="/blog" className="text-primary">Back to Blog</Link></div></main>;
    const sections = [...(blog.sections || [])].sort((a, b) => (a.section_order ?? 0) - (b.section_order ?? 0));
    return <main className="pt-24 md:pt-28 px-6 pb-20"><article className="max-w-4xl mx-auto">
      <Link to="/blog" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-muted-foreground hover:text-primary mb-10"><ArrowLeft size={14} /> All Articles</Link>
      {blog.featured_image_url && <img src={blog.featured_image_url} alt={blog.title} className="w-full aspect-[16/8] object-cover mb-10" />}
      <div className="max-w-3xl mx-auto"><div className="divider-gold mb-8" /><div className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.15em] text-muted-foreground mb-5">{blog.published_at && <span className="inline-flex items-center gap-2"><CalendarDays size={14} /> {formatDate(blog.published_at)}</span>}{blog.author_name && <span>By {blog.author_name}</span>}</div><h1 className="text-4xl md:text-6xl font-serif leading-tight mb-6">{blog.title}</h1>{blog.short_description && <p className="text-xl text-muted-foreground leading-relaxed mb-12">{blog.short_description}</p>}
        {blog.tags?.length ? <div className="flex flex-wrap gap-2 mb-12">{blog.tags.map(tag => <span key={tag.id ?? tag.slug ?? tag.name} className="px-3 py-1 border border-border text-xs uppercase tracking-wider text-muted-foreground">{tag.name}</span>)}</div> : null}
        <div className="space-y-12">{sections.map((section, index) => <section key={section.id ?? index}>{section.heading && <h2 className="text-2xl md:text-3xl font-serif mb-4">{section.heading}</h2>}<div className="text-muted-foreground leading-8 text-lg whitespace-pre-line">{section.content}</div>{blog.images?.find(image => image.image_order === index) && <img src={blog.images.find(image => image.image_order === index)!.image_url} alt={blog.images.find(image => image.image_order === index)!.alt_text || blog.title} className="w-full mt-8 object-cover" loading="lazy" />}</section>)}</div>
      </div>
    </article></main>;
  }

  return <main className="pt-24 md:pt-28 px-6 pb-20"><section className="max-w-7xl mx-auto"><div className="max-w-3xl mx-auto text-center py-14 md:py-20"><div className="divider-gold mx-auto mb-8" /><p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-4">IDEXCY Journal</p><h1 className="text-5xl md:text-6xl font-serif mb-6">The <span className="text-gold-gradient">IDEXCY Blog</span></h1><p className="text-lg text-muted-foreground leading-relaxed">Stories, insights and ideas about chocolate, cacao, monk fruit and better ingredients.</p></div>
    {blogs.length === 0 ? <div className="border border-border p-12 text-center text-muted-foreground">No published articles yet.</div> : <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">{blogs.map(item => <article key={item.id} className="group border border-border bg-card overflow-hidden flex flex-col"><Link to={`/blog/${item.slug}`} className="block overflow-hidden bg-secondary">{item.featured_image_url ? <img src={item.featured_image_url} alt={item.title} className="w-full aspect-[16/10] object-cover transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" /> : <div className="aspect-[16/10] flex items-center justify-center text-primary/50 font-serif text-4xl">IDEXCY</div>}</Link><div className="p-6 flex flex-col flex-1"><div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-4">{item.published_at && <><CalendarDays size={12} /> {formatDate(item.published_at)}</>}</div><h2 className="text-2xl font-serif leading-tight mb-3"><Link to={`/blog/${item.slug}`} className="hover:text-primary transition-colors">{item.title}</Link></h2><p className="text-muted-foreground leading-relaxed line-clamp-3 flex-1">{item.short_description}</p><Link to={`/blog/${item.slug}`} className="inline-flex items-center gap-2 mt-6 text-xs uppercase tracking-[0.15em] text-primary">Read Article <ArrowRight size={14} /></Link></div></article>)}</div>}
  </section></main>;
};

export default BlogPage;
