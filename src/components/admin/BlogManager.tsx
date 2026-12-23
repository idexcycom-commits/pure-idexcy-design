import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";

export type BlogSection = { id?: number; heading: string; content: string; section_order?: number };
export type BlogImage = { id?: number; image_url: string; alt_text: string; image_order?: number };
export type BlogTag = { id?: number; name: string; slug?: string };
export type ApiBlog = {
  id: number | string; title: string; slug: string; short_description: string;
  featured_image_url?: string; meta_title?: string; meta_description?: string;
  author_name?: string; status?: "draft" | "published" | string;
  published_at?: string | null; created_at?: string; updated_at?: string;
  sections?: BlogSection[]; images?: BlogImage[]; tags?: BlogTag[];
};

type BlogForm = {
  title: string; slug: string; shortDescription: string; featuredImageUrl: string;
  metaTitle: string; metaDescription: string; authorName: string;
  status: "draft" | "published"; publishedAt: string;
  sections: BlogSection[]; images: BlogImage[]; tags: string[];
};

const emptyForm = (): BlogForm => ({
  title: "", slug: "", shortDescription: "", featuredImageUrl: "",
  metaTitle: "", metaDescription: "", authorName: "IDEXCY", status: "draft",
  publishedAt: "", sections: [{ heading: "", content: "" }], images: [], tags: [],
});

const slugify = (value: string) => value.toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// IMPORTANT: this is the deployed Cloudflare Worker URL that is known to work in Postman.
const BLOG_API_URL = "https://d1-server.idexcy-com.workers.dev/api/admin/blogs";

async function blogRequest<T>(method: "GET" | "POST" | "PUT" | "DELETE", token: string | null, id?: string | number, body?: unknown): Promise<T> {
  const url = id === undefined ? BLOG_API_URL : `${BLOG_API_URL}/${encodeURIComponent(String(id))}`;
  const response = await fetch(url, {
    method,
    headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await response.text();
  let json: any = {};
  if (text) { try { json = JSON.parse(text); } catch { throw new Error(`Invalid server response (${response.status})`); } }
  if (!response.ok || json?.success === false) throw new Error(json?.message || json?.error || `Blog request failed (${response.status})`);
  return json as T;
}

const BlogManager = () => {
  const { token } = useAuth();
  const [blogs, setBlogs] = useState<ApiBlog[]>([]);
  const [form, setForm] = useState<BlogForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadBlogs = async () => {
    setLoading(true);
    try {
      const data = await blogRequest<{ success: boolean; blogs?: ApiBlog[] }>("GET", token);
      setBlogs(Array.isArray(data.blogs) ? data.blogs : []);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Failed to load blogs"); }
    finally { setLoading(false); }
  };
  useEffect(() => { void loadBlogs(); }, [token]);

  const resetForm = () => { setEditingId(null); setForm(emptyForm()); };

  const editBlog = async (id: string | number) => {
    try {
      const data = await blogRequest<{ success: boolean; blog?: ApiBlog }>("GET", token, id);
      const blog = data.blog; if (!blog) throw new Error("Blog not found");
      setEditingId(id);
      setForm({
        title: blog.title ?? "", slug: blog.slug ?? "", shortDescription: blog.short_description ?? "",
        featuredImageUrl: blog.featured_image_url ?? "", metaTitle: blog.meta_title ?? "",
        metaDescription: blog.meta_description ?? "", authorName: blog.author_name ?? "IDEXCY",
        status: blog.status === "published" ? "published" : "draft",
        publishedAt: blog.published_at ? new Date(blog.published_at).toISOString().slice(0, 16) : "",
        sections: blog.sections?.map(s => ({ id: s.id, heading: s.heading ?? "", content: s.content ?? "", section_order: s.section_order })) ?? [{ heading: "", content: "" }],
        images: blog.images?.map(i => ({ id: i.id, image_url: i.image_url ?? "", alt_text: i.alt_text ?? "", image_order: i.image_order })) ?? [],
        tags: blog.tags?.map(t => t.name) ?? [],
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) { toast.error(error instanceof Error ? error.message : "Failed to load blog"); }
  };

  const saveBlog = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim() || !form.shortDescription.trim()) { toast.error("Title and short description are required"); return; }
    const slug = slugify(form.slug || form.title);
    if (!slug) { toast.error("Please enter a valid title or slug"); return; }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(), slug, shortDescription: form.shortDescription.trim(),
        featuredImageUrl: form.featuredImageUrl.trim(), metaTitle: form.metaTitle.trim(),
        metaDescription: form.metaDescription.trim(), authorName: form.authorName.trim() || "IDEXCY",
        status: form.status,
        publishedAt: form.status === "published" ? (form.publishedAt ? new Date(form.publishedAt).toISOString() : new Date().toISOString()) : null,
        sections: form.sections.filter(s => s.content.trim()).map(s => ({ heading: s.heading.trim(), content: s.content.trim() })),
        images: form.images.filter(i => i.image_url.trim()).map((i, index) => ({ imageUrl: i.image_url.trim(), altText: i.alt_text.trim(), imageOrder: index })),
        tags: form.tags.map(t => t.trim()).filter(Boolean),
      };
      if (editingId === null) { await blogRequest("POST", token, undefined, payload); toast.success("Blog added successfully"); }
      else { await blogRequest("PUT", token, editingId, payload); toast.success("Blog updated successfully"); }
      resetForm(); await loadBlogs();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Failed to save blog"); }
    finally { setSaving(false); }
  };

  const deleteBlog = async (id: string | number) => {
    if (!window.confirm("Delete this blog permanently?")) return;
    try { await blogRequest("DELETE", token, id); setBlogs(current => current.filter(b => String(b.id) !== String(id))); if (String(editingId) === String(id)) resetForm(); toast.success("Blog deleted successfully"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Failed to delete blog"); }
  };

  const updateSection = (index: number, patch: Partial<BlogSection>) => setForm(c => ({ ...c, sections: c.sections.map((s, i) => i === index ? { ...s, ...patch } : s) }));
  const updateImage = (index: number, patch: Partial<BlogImage>) => setForm(c => ({ ...c, images: c.images.map((i, n) => n === index ? { ...i, ...patch } : i) }));

  return <div className="space-y-10">
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div><h2 className="text-2xl font-serif">{editingId === null ? "Add Blog" : "Update Blog"}</h2><p className="text-sm text-muted-foreground mt-1">Create structured articles with sections, images and tags.</p></div>
      {editingId !== null && <Button type="button" variant="outline" onClick={resetForm}><X size={16} /> Cancel Edit</Button>}
    </div>

    <form onSubmit={saveBlog} className="border border-border p-6 md:p-8 space-y-8">
      <div className="grid md:grid-cols-2 gap-6">
        <Field label="Title"><Input value={form.title} onChange={e => setForm(c => ({ ...c, title: e.target.value, slug: c.slug ? c.slug : slugify(e.target.value) }))} placeholder="Blog title" required /></Field>
        <Field label="Slug"><Input value={form.slug} onChange={e => setForm(c => ({ ...c, slug: slugify(e.target.value) }))} placeholder="blog-slug" /></Field>
      </div>
      <Field label="Short Description"><Textarea value={form.shortDescription} onChange={e => setForm(c => ({ ...c, shortDescription: e.target.value }))} rows={4} required /></Field>
      <div className="grid md:grid-cols-2 gap-6">
        <Field label="Featured Image URL"><Input value={form.featuredImageUrl} onChange={e => setForm(c => ({ ...c, featuredImageUrl: e.target.value }))} placeholder="https://..." /></Field>
        <Field label="Author"><Input value={form.authorName} onChange={e => setForm(c => ({ ...c, authorName: e.target.value }))} /></Field>
      </div>

      <div><div className="flex items-center justify-between mb-4"><h3 className="font-serif text-xl">Article Sections</h3><Button type="button" variant="outline" onClick={() => setForm(c => ({ ...c, sections: [...c.sections, { heading: "", content: "" }] }))}><Plus size={16} /> Add Section</Button></div>
        <div className="space-y-4">{form.sections.map((section, index) => <div key={index} className="border border-border p-4 space-y-4"><div className="flex justify-between"><p className="text-xs uppercase tracking-widest text-muted-foreground">Section {index + 1}</p>{form.sections.length > 1 && <button type="button" onClick={() => setForm(c => ({ ...c, sections: c.sections.filter((_, i) => i !== index) }))} className="text-muted-foreground hover:text-destructive"><X size={16} /></button>}</div><Input value={section.heading} onChange={e => updateSection(index, { heading: e.target.value })} placeholder="Section heading" /><Textarea value={section.content} onChange={e => updateSection(index, { content: e.target.value })} placeholder="Paragraph content..." rows={6} /></div>)}</div>
      </div>

      <div><div className="flex items-center justify-between mb-4"><h3 className="font-serif text-xl">Images</h3><Button type="button" variant="outline" onClick={() => setForm(c => ({ ...c, images: [...c.images, { image_url: "", alt_text: "" }] }))}><Plus size={16} /> Add Image</Button></div>
        <div className="space-y-4">{form.images.map((image, index) => <div key={index} className="border border-border p-4 grid md:grid-cols-[1fr_1fr_auto] gap-4 items-end"><Field label={`Image ${index + 1} URL`}><Input value={image.image_url} onChange={e => updateImage(index, { image_url: e.target.value })} placeholder="https://..." /></Field><Field label="Alt Text"><Input value={image.alt_text} onChange={e => updateImage(index, { alt_text: e.target.value })} placeholder="Image description" /></Field><button type="button" onClick={() => setForm(c => ({ ...c, images: c.images.filter((_, i) => i !== index) }))} className="h-10 px-3 border border-border hover:border-destructive hover:text-destructive"><Trash2 size={16} /></button></div>)}</div>
      </div>

      <div><h3 className="font-serif text-xl mb-4">Tags</h3><div className="flex flex-wrap gap-2 mb-3">{form.tags.map((tag, index) => <button key={`${tag}-${index}`} type="button" onClick={() => setForm(c => ({ ...c, tags: c.tags.filter((_, i) => i !== index) }))} className="border border-border px-3 py-1 text-xs uppercase tracking-wider hover:border-destructive">{tag} ×</button>)}</div><Input placeholder="Type a tag and press Enter" onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); const value = e.currentTarget.value.trim(); if (value && !form.tags.some(t => t.toLowerCase() === value.toLowerCase())) { setForm(c => ({ ...c, tags: [...c.tags, value] })); e.currentTarget.value = ""; } } }} /></div>

      <div className="grid md:grid-cols-3 gap-6">
        <Field label="Status"><select value={form.status} onChange={e => setForm(c => ({ ...c, status: e.target.value as BlogForm["status"] }))} className="w-full h-10 border border-border bg-background px-3 text-sm"><option value="draft">Draft</option><option value="published">Published</option></select></Field>
        <Field label="Published At"><Input type="datetime-local" value={form.publishedAt} onChange={e => setForm(c => ({ ...c, publishedAt: e.target.value }))} disabled={form.status !== "published"} /></Field>
        <div className="flex items-end"><Button type="submit" disabled={saving} className="w-full">{saving ? "Saving..." : editingId === null ? "Add Blog" : "Update Blog"}</Button></div>
      </div>
      <div className="border-t border-border pt-6 grid md:grid-cols-2 gap-6"><Field label="Meta Title"><Input value={form.metaTitle} onChange={e => setForm(c => ({ ...c, metaTitle: e.target.value }))} /></Field><Field label="Meta Description"><Textarea value={form.metaDescription} onChange={e => setForm(c => ({ ...c, metaDescription: e.target.value }))} rows={3} /></Field></div>
    </form>

    <div><div className="flex items-center justify-between mb-5"><h2 className="text-xs tracking-[0.2em] uppercase text-muted-foreground">{blogs.length} {blogs.length === 1 ? "blog" : "blogs"}</h2><Button type="button" variant="outline" onClick={resetForm}><Plus size={16} /> New Blog</Button></div>
      {loading ? <p className="text-sm text-muted-foreground">Loading blogs…</p> : blogs.length === 0 ? <div className="border border-border p-10 text-center text-sm text-muted-foreground">No blogs yet. Create your first article above.</div> : <div className="border border-border overflow-x-auto"><table className="w-full text-sm"><thead className="bg-secondary text-xs tracking-[0.15em] uppercase text-muted-foreground"><tr><th className="text-left px-4 py-3">Blog</th><th className="text-left px-4 py-3">Status</th><th className="text-left px-4 py-3">Published</th><th className="text-right px-4 py-3">Actions</th></tr></thead><tbody>{blogs.map(blog => <tr key={String(blog.id)} className="border-t border-border"><td className="px-4 py-4"><div className="font-serif text-lg">{blog.title}</div><div className="text-xs text-muted-foreground mt-1">/blog/{blog.slug}</div></td><td className="px-4 py-4"><span className="text-xs uppercase tracking-wider">{blog.status ?? "draft"}</span></td><td className="px-4 py-4 text-muted-foreground">{blog.published_at ? new Date(blog.published_at).toLocaleDateString() : "—"}</td><td className="px-4 py-4"><div className="flex justify-end gap-2"><Button type="button" variant="outline" size="sm" onClick={() => void editBlog(blog.id)}><Pencil size={14} /> Edit</Button><Button type="button" variant="outline" size="sm" onClick={() => void deleteBlog(blog.id)} className="hover:text-destructive hover:border-destructive"><Trash2 size={14} /> Delete</Button></div></td></tr>)}</tbody></table></div>}
    </div>
  </div>;
};

const Field = ({ label, children }: { label: string; children: ReactNode }) => <div className="space-y-2"><Label className="text-xs uppercase tracking-widest text-muted-foreground">{label}</Label>{children}</div>;
export default BlogManager;
