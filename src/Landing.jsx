import React, { useEffect, useRef, useState } from "react";
import "./Landing.css";

const FEATURES = [
    {
        icon: "📤",
        title: "Upload Documents",
        desc: "Register any document on-chain with a cryptographic hash, type, and metadata. Every upload is permanently recorded on Stellar.",
        color: "blue",
    },
    {
        icon: "🔗",
        title: "Granular Sharing",
        desc: "Grant or revoke read access per-address with a single transaction. Your documents stay private by default.",
        color: "teal",
    },
    {
        icon: "🔄",
        title: "Version Control",
        desc: "Update document hashes as your files evolve. The contract tracks version numbers and timestamps automatically.",
        color: "violet",
    },
    {
        icon: "🔍",
        title: "On-Chain Browse",
        desc: "Query any document by ID, list all registered documents, or fetch the global document count — all from the blockchain.",
        color: "green",
    },
    {
        icon: "⚡",
        title: "Freighter Wallet",
        desc: "Connect with Freighter in one click. No seed phrase exposure — all signing happens securely in your browser extension.",
        color: "amber",
    },
    {
        icon: "🛡",
        title: "Ownership Proof",
        desc: "The contract enforces owner-only writes. Your address is the key — no centralised authority can alter your records.",
        color: "red",
    },
];

const STEPS = [
    { n: "01", title: "Install Freighter", desc: "Download the Freighter browser extension and create or import your Stellar wallet." },
    { n: "02", title: "Connect & Fund", desc: "Click \"Connect Freighter\" and ensure your testnet account has XLM for transaction fees." },
    { n: "03", title: "Upload a Document", desc: "Give your document a unique ID, paste its IPFS hash, and submit. Signed and recorded in seconds." },
    { n: "04", title: "Share & Manage", desc: "Use the Sharing tab to grant access by address, or revoke it at any time." },
];

const STATS = [
    { value: "< 5s", label: "Avg. confirmation" },
    { value: "100%", label: "On-chain storage" },
    { value: "0", label: "Trusted third-parties" },
    { value: "∞", label: "Document IDs" },
];

export default function Landing({ onEnterApp }) {
    const [scrolled, setScrolled] = useState(false);

    // Intersection observer for scroll-in animations
    const observerRef = useRef(null);
    useEffect(() => {
        observerRef.current = new IntersectionObserver(
            (entries) => entries.forEach((e) => {
                if (e.isIntersecting) e.target.classList.add("visible");
            }),
            { threshold: 0.12 }
        );
        document.querySelectorAll(".reveal").forEach((el) => observerRef.current.observe(el));
        return () => observerRef.current?.disconnect();
    }, []);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 30);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <div className="landing">
            {/* ── Nav ── */}
            <nav className={`land-nav ${scrolled ? "scrolled" : ""}`}>
                <div className="land-nav-inner">
                    <div className="land-logo">
                        <span className="land-logo-icon">🗂</span>
                        <span className="land-logo-text">StellarDocs</span>
                    </div>
                    <div className="land-nav-links">
                        <a href="#features">Features</a>
                        <a href="#how">How it works</a>
                        <a href="#stats">Stats</a>
                    </div>
                    <button id="nav-cta" className="land-nav-cta" onClick={onEnterApp}>
                        Launch App →
                    </button>
                </div>
            </nav>

            {/* ── Hero ── */}
            <section className="land-hero">
                <div className="land-hero-orb land-orb-1" />
                <div className="land-hero-orb land-orb-2" />
                <div className="land-hero-orb land-orb-3" />

                <div className="land-hero-content">
                    <div className="land-hero-badge reveal">
                        <span className="badge-dot" />
                        Stellar Soroban · Testnet
                    </div>

                    <h1 className="land-hero-title reveal">
                        Document sharing,
                        <br />
                        <span className="grad-text">re‑imagined on-chain.</span>
                    </h1>

                    <p className="land-hero-sub reveal">
                        Upload, version, and share your documents using cryptographic proofs on the Stellar blockchain.
                        No centralised server. No middleman. Just trust — enforced by code.
                    </p>

                    <div className="land-hero-actions reveal">
                        <button id="hero-cta-primary" className="land-btn-primary" onClick={onEnterApp}>
                            ⚡ Launch App
                        </button>
                        <a
                            id="hero-cta-docs"
                            className="land-btn-ghost"
                            href="https://developers.stellar.org/docs/smart-contracts"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            📖 Read the Docs
                        </a>
                    </div>

                    <div className="land-hero-tags reveal">
                        <span className="tag">Soroban Smart Contracts</span>
                        <span className="tag">IPFS-ready</span>
                        <span className="tag">Freighter Wallet</span>
                        <span className="tag">Testnet</span>
                    </div>
                </div>

                {/* Floating mock UI card */}
                <div className="land-hero-mockup reveal">
                    <div className="mock-bar">
                        <span className="mock-dot red" />
                        <span className="mock-dot amber" />
                        <span className="mock-dot green" />
                        <span className="mock-url">stellar-docs.app</span>
                    </div>
                    <div className="mock-body">
                        <div className="mock-row mock-row--header">
                            <span>📤 Upload Document</span>
                        </div>
                        <div className="mock-field">
                            <div className="mock-label">DOCUMENT ID</div>
                            <div className="mock-input">whitepaper-v2</div>
                        </div>
                        <div className="mock-field">
                            <div className="mock-label">DOCUMENT HASH</div>
                            <div className="mock-input mono">QmX9r7…f3a2b</div>
                        </div>
                        <div className="mock-field">
                            <div className="mock-label">TYPE</div>
                            <div className="mock-input">
                                <span className="mock-badge">📕 PDF</span>
                            </div>
                        </div>
                        <div className="mock-btn-row">
                            <div className="mock-btn primary">📤 Upload Document</div>
                            <div className="mock-btn ghost">🔄 Update</div>
                        </div>
                        <div className="mock-success">
                            <span>✅</span> Transaction confirmed · 3.2s
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Stats ── */}
            <section className="land-stats" id="stats">
                {STATS.map(({ value, label }) => (
                    <div className="land-stat reveal" key={label}>
                        <div className="land-stat-value">{value}</div>
                        <div className="land-stat-label">{label}</div>
                    </div>
                ))}
            </section>

            {/* ── Features ── */}
            <section className="land-features" id="features">
                <div className="land-section-header reveal">
                    <p className="land-eyebrow">What you get</p>
                    <h2>Everything you need to manage docs on-chain</h2>
                    <p className="land-section-sub">
                        A complete document lifecycle — from first upload to version history and access control — all enforced by a Soroban smart contract.
                    </p>
                </div>
                <div className="land-features-grid">
                    {FEATURES.map(({ icon, title, desc, color }) => (
                        <div className={`land-feature-card reveal color-${color}`} key={title}>
                            <div className="feat-icon">{icon}</div>
                            <h3>{title}</h3>
                            <p>{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── How it works ── */}
            <section className="land-how" id="how">
                <div className="land-section-header reveal">
                    <p className="land-eyebrow">Quick start</p>
                    <h2>Up and running in 4 steps</h2>
                </div>
                <div className="land-steps">
                    {STEPS.map(({ n, title, desc }) => (
                        <div className="land-step reveal" key={n}>
                            <div className="step-number">{n}</div>
                            <div className="step-body">
                                <h3>{title}</h3>
                                <p>{desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── CTA Banner ── */}
            <section className="land-cta-banner reveal">
                <div className="land-cta-orb" />
                <h2>Ready to put your documents on-chain?</h2>
                <p>Connect your Freighter wallet and upload your first document in under a minute.</p>
                <button id="banner-cta" className="land-btn-primary large" onClick={onEnterApp}>
                    ⚡ Launch StellarDocs
                </button>
            </section>

            {/* ── Footer ── */}
            <footer className="land-footer">
                <div className="land-footer-inner">
                    <div className="land-logo">
                        <span className="land-logo-icon">🗂</span>
                        <span className="land-logo-text">StellarDocs</span>
                    </div>
                    <p className="land-footer-note">
                        Built on Stellar Soroban · Project 18 · Testnet only
                    </p>
                    <p className="land-footer-note small">
                        No liability. Use at your own risk on testnet.
                    </p>
                </div>
            </footer>
        </div>
    );
}
