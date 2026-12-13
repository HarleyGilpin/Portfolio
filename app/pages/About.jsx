import React from 'react';
import { Link } from 'react-router';

import SEO from '../components/SEO';

const About = () => {
    return (
        <div className="pt-24 pb-16 container mx-auto px-4">
            <SEO title="About Me" description="Harley Gilpin is a web developer and CISA-certified IT auditor in Eugene, Oregon, building secure websites and AI automation for small businesses since 2011." keywords="Harley Gilpin, web developer, CISA, IT auditor, SOC 2, secure AI integration, compliance automation, Eugene Oregon" />
            <h1 className="text-4xl md:text-5xl font-bold mb-12 text-center"><span className="text-gradient">About Me</span></h1>

            <div className="space-y-12 max-w-4xl mx-auto">
                {/* Intro / UVP */}
                <div className="glass-panel p-8 md:p-10">
                    <h2 className="text-2xl font-bold mb-4 text-text-primary">A Web Developer Who Audits Security for a Living</h2>
                    <p className="text-lg text-text-secondary leading-relaxed">
                        I build websites, client portals, and automation for small businesses, and I'm a CISA-certified IT auditor.
                        Most small businesses can't afford a separate developer and security consultant. With me they get both in one
                        person, so the site that takes their payments or the AI tool that reads their documents gets checked by someone
                        who tests access controls for a living.
                    </p>
                </div>

                {/* Background */}
                <div className="glass-panel p-8 md:p-10">
                    <h2 className="text-2xl font-bold mb-4 text-text-primary">My Journey</h2>
                    <div className="space-y-4 text-text-secondary leading-relaxed">
                        <p>
                            I started building websites for clients in <strong>2011</strong> and have shipped <strong>20+ production sites</strong> since,
                            from contractor marketing sites to Stripe-powered membership platforms. Every one gets TLS, a Content Security Policy, and
                            input validation, and the firewall I run in front of them blocked over 15,000 intrusion attempts in one year.
                        </p>
                        <p>
                            Since 2022 I've worked as an IT auditor at <strong>Armanino</strong>, testing SOC 1 and SOC 2 controls for financial
                            institutions, credit bureaus, and SaaS companies. I earned my <strong>CISA certification from ISACA in March 2026</strong>.
                            On the job I built a Django platform that removed 2,000+ manual hours in its first year, using <span className="text-text-primary font-medium">Python</span>,
                            {' '}<span className="text-text-primary font-medium">Alteryx Designer</span>, and the <span className="text-text-primary font-medium">Microsoft Power Platform</span> along the way.
                        </p>
                        <p>
                            That combination is why I take on AI and automation work carefully. Plenty of people can connect your inbox or shared
                            drive to a language model. Before I do, I want to know what data it can reach, who can see what it produces, and
                            whether it fits your client contracts and regulations. Then I build it, and document it so you can show an auditor.
                        </p>
                        <p>
                            I've built for clients in <strong>accounting, music, gaming, fitness, and construction</strong>, so I'm used to
                            learning how a business actually runs before I write any code.
                        </p>
                    </div>
                </div>

                {/* Skills Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="glass-panel p-8">
                        <h3 className="text-xl font-bold mb-6 text-[var(--accent-secondary)]">Technical Stack</h3>
                        <div className="flex flex-wrap gap-2">
                            {['React', 'Next.js', 'Python', 'Django', 'Kotlin', 'PostgreSQL', 'Stripe'].map(skill => (
                                <span key={skill} className="px-3 py-1 bg-[#1a1a1a] rounded-full text-sm text-[var(--accent-primary)] border border-[var(--accent-primary)]/20">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="glass-panel p-8">
                        <h3 className="text-xl font-bold mb-6 text-[var(--accent-tertiary)]">Security & Compliance</h3>
                        <div className="flex flex-wrap gap-2">
                            {['CISA', 'SOC 1 / SOC 2', 'NIST CSF', 'IAM', 'CSP / TLS', 'WAF'].map(tool => (
                                <span key={tool} className="px-3 py-1 bg-[#1a1a1a] rounded-full text-sm text-white border border-[var(--accent-tertiary)]/30">
                                    {tool}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Personal */}
                <div className="glass-panel p-8 md:p-10">
                    <h2 className="text-2xl font-bold mb-4 text-text-primary">Beyond the Code</h2>
                    <p className="text-text-secondary leading-relaxed">
                        When I'm not optimizing workflows or debugging code, you can find me on the slopes <strong>snowboarding</strong>,
                        on the trails <strong>running</strong>, or staying active.
                        I bring the same discipline and drive from my days as a collegiate <strong>sprints and jumps track athlete</strong> to my professional work.
                        I also love contributing to open source projects; the code for this website is freely available on my <a href="https://github.com/HarleyGilpin/Portfolio" target="_blank" rel="noopener noreferrer" className="text-[var(--accent-primary)] hover:underline">GitHub</a>.
                    </p>
                </div>

                {/* CTA */}
                <div className="text-center py-8">
                    <p className="text-xl text-text-primary mb-8">Have a site, a security question, or an AI project in mind?</p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/services" className="px-8 py-3 rounded-lg font-bold bg-[var(--accent-primary)] text-black hover:opacity-90 transition-opacity">
                            View My Services
                        </Link>
                        <Link to="/contact" className="px-8 py-3 rounded-lg font-bold border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-black transition-all">
                            Contact Me
                        </Link>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default About;
