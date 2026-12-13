import React from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { Code2, ShieldCheck, ExternalLink, ArrowRight, Quote, CircleAlert, Hammer, CircleCheck } from 'lucide-react';

import SEO from '../components/SEO';
import { SITE_URL } from '../lib/site';
import { caseStudies, testimonials } from '../data/caseStudies';

const categoryIcons = {
    Web: Code2,
    Security: ShieldCheck,
};

const FadeIn = ({ children, className = '', delay = 0, ...props }) => (
    <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, delay, ease: 'easeOut' }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
);

const Block = ({ icon, title, children }) => (
    <div>
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-accent-secondary mb-3">
            {icon} {title}
        </h3>
        {children}
    </div>
);

const BulletList = ({ items }) => (
    <ul className="space-y-2">
        {items.map(item => (
            <li key={item} className="flex gap-3 text-sm text-text-secondary">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent-secondary flex-shrink-0" />
                <span>{item}</span>
            </li>
        ))}
    </ul>
);

const CaseStudies = () => {
    const shown = testimonials.filter(t => t.quote && t.name);

    return (
        <div className="pt-4 pb-16 container mx-auto px-4">
            <SEO
                title="Case Studies"
                description="How Harley Gilpin approaches client work: the problem, what was built, and what changed. Local SEO, Stripe membership platforms, and security hardening for small-business sites."
                keywords="case studies, web development, small business websites, Stripe, Astro, local SEO, website security, WAF, Eugene Oregon"
                url={`${SITE_URL}/case-studies`}
            />
            <h1 className="text-4xl font-bold mb-4"><span className="text-gradient">Case Studies</span></h1>
            <p className="text-text-secondary max-w-2xl mb-12">
                A few projects told the long way: what the client was up against, what I built, and what it changed.
            </p>

            <div className="space-y-10">
                {caseStudies.map((study) => {
                    const CategoryIcon = categoryIcons[study.category] ?? Code2;
                    const results = study.results.filter(Boolean);
                    return (
                        <FadeIn key={study.slug} id={study.slug} className="glass-panel p-6 md:p-10 scroll-mt-24">
                            <article>
                                <div className="flex flex-wrap items-center gap-3 mb-4">
                                    <span className="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full bg-accent-secondary/10 text-text-primary border border-accent-secondary/40">
                                        <CategoryIcon size={14} /> {study.category}
                                    </span>
                                    {study.client && (
                                        <span className="text-xs text-text-muted">{study.client}</span>
                                    )}
                                </div>
                                <h2 className="text-2xl md:text-3xl font-bold mb-3">{study.title}</h2>
                                <p className="text-text-secondary mb-8">{study.summary}</p>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                                    <Block icon={<CircleAlert size={16} />} title="The problem">
                                        <p className="text-sm text-text-secondary">{study.problem}</p>
                                    </Block>
                                    <Block icon={<Hammer size={16} />} title="What I built">
                                        <BulletList items={study.built} />
                                    </Block>
                                    {results.length > 0 && (
                                        <Block icon={<CircleCheck size={16} />} title="The result">
                                            <BulletList items={results} />
                                        </Block>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div className="flex flex-wrap gap-2">
                                        {study.tags.map(tag => (
                                            <span key={tag} className="px-3 py-1 text-xs rounded-full bg-white/5 text-accent-primary border border-accent-primary/20">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    {study.link && (
                                        <a
                                            href={study.link.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-sm text-accent-primary hover:text-text-primary transition-colors"
                                        >
                                            {study.link.label} <ExternalLink size={14} />
                                        </a>
                                    )}
                                </div>
                            </article>
                        </FadeIn>
                    );
                })}
            </div>

            {shown.length > 0 && (
                <section className="mt-16">
                    <h2 className="text-2xl font-bold mb-6">What clients say</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {shown.map((t, index) => (
                            <FadeIn key={t.name} delay={(index % 2) * 0.1} className="glass-panel p-6">
                                <figure>
                                    <Quote className="text-accent-primary mb-3" size={20} />
                                    <blockquote className="text-text-primary mb-4">{t.quote}</blockquote>
                                    <figcaption className="text-sm text-text-secondary">
                                        <span className="font-bold text-text-primary">{t.name}</span>
                                        {[t.role, t.company].filter(Boolean).length > 0 && `, ${[t.role, t.company].filter(Boolean).join(', ')}`}
                                    </figcaption>
                                </figure>
                            </FadeIn>
                        ))}
                    </div>
                </section>
            )}

            <FadeIn className="glass-panel p-8 mt-16 text-center">
                <h2 className="text-2xl font-bold mb-3">Have a project like one of these?</h2>
                <p className="text-text-secondary mb-6">Tell me what you're working with and I'll tell you how I'd approach it.</p>
                <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-8 py-3 rounded-lg font-bold border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-black transition-all"
                >
                    Get in touch <ArrowRight size={16} />
                </Link>
            </FadeIn>
        </div>
    );
};

export default CaseStudies;
