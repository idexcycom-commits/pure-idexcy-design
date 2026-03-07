import { useState } from "react";

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="pt-20">
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="divider-gold mb-8" />
          <h1 className="text-4xl md:text-5xl font-serif mb-4">
            Get in <span className="text-gold-gradient">Touch</span>
          </h1>
          <p className="text-muted-foreground text-lg mb-12">
            Questions, collaborations, or just want to say hello. We'd love to hear from you.
          </p>

          {submitted ? (
            <div className="p-10 border border-primary bg-card text-center animate-fade-in">
              <span className="text-primary text-3xl mb-4 block">✦</span>
              <h3 className="text-xl font-serif mb-2">Thank You</h3>
              <p className="text-muted-foreground">We'll get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm tracking-[0.1em] uppercase text-foreground mb-2">Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-secondary border border-border px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm tracking-[0.1em] uppercase text-foreground mb-2">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-secondary border border-border px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm tracking-[0.1em] uppercase text-foreground mb-2">Message</label>
                <textarea
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-secondary border border-border px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none"
                  placeholder="Your message"
                />
              </div>
              <button
                type="submit"
                className="bg-gold-gradient text-primary-foreground px-10 py-4 text-sm tracking-[0.2em] uppercase font-body font-medium hover:opacity-90 transition-opacity w-full"
              >
                Send Message
              </button>
            </form>
          )}

          {/* Contact Info */}
          <div className="mt-16 pt-12 border-t border-border">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm tracking-[0.15em] uppercase text-foreground mb-3">Email</h3>
                <a href="mailto:hello@idexcy.com" className="text-muted-foreground hover:text-primary transition-colors">
                  idexcy.com@gmail.com
                </a>
              </div>
              <div>
                <h3 className="text-sm tracking-[0.15em] uppercase text-foreground mb-3">Social</h3>
                <div className="flex gap-6">
                  <a href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Instagram</a>
                  <a href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Twitter</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ContactPage;
