import React, { useState, useRef, useEffect, useCallback } from "react";
import { checkConnection, uploadDoc, shareDoc, revokeAccess, updateDoc, getDoc, listDocs, getDocCount } from "../lib/stellar.js";
import "./App.css";

// ── Utilities ──────────────────────────────────────────────────────────────

const toOutput = (value) => {
    if (typeof value === "string") return value;
    return JSON.stringify(value, null, 2);
};

/** Parse the raw error string into something human-readable */
const parseContractError = (err) => {
    const msg = err?.message || String(err);

    // Contract error codes from DocError enum in lib.rs
    if (msg.includes("#1") || msg.includes("NotFound"))       return { code: 1, label: "Document Not Found",   hint: "No document exists with that ID. Check the ID or upload it first." };
    if (msg.includes("#2") || msg.includes("NotOwner"))       return { code: 2, label: "Not the Owner",        hint: "Only the document's original owner can perform this action." };
    if (msg.includes("#3") || msg.includes("AlreadyExists"))  return { code: 3, label: "Document Already Exists", hint: "A document with this ID is already on-chain. Use a new ID or switch to \"Update Version\" to modify its hash." };
    if (msg.includes("#4") || msg.includes("InvalidTitle"))   return { code: 4, label: "Invalid Title",        hint: "Title cannot be empty." };
    if (msg.includes("#5") || msg.includes("InvalidHash"))    return { code: 5, label: "Invalid Hash",         hint: "Document hash cannot be empty." };
    if (msg.includes("#6") || msg.includes("InvalidSize"))    return { code: 6, label: "Invalid File Size",    hint: "File size must be greater than 0." };
    return null; // not a known contract error
};

/** Generate a short unique document ID like "doc-a3f7" */
const genUniqueId = () =>
    "doc-" + Math.random().toString(36).slice(2, 6) + Date.now().toString(36).slice(-3);

const initialForm = () => ({
    id: "doc1",
    owner: "",
    title: "Project Whitepaper",
    docHash: "QmXoYpBf7c5e4a1d2b3...",
    docType: "pdf",
    fileSize: "2048",
    sharedWith: "",
    revokedFrom: "",
    newHash: "",
    newSize: "",
});

const FILE_TYPE_ICONS = { pdf: "📕", doc: "📄", img: "🖼" };

const TABS = [
    { label: "Upload",  icon: "📤" },
    { label: "Sharing", icon: "👥" },
    { label: "Browse",  icon: "🔍" },
];

// ── Component ──────────────────────────────────────────────────────────────

export default function App({ onBack }) {
    const [form, setForm]         = useState(initialForm);
    const [output, setOutput]     = useState("Ready.");
    const [isBusy, setIsBusy]     = useState(false);
    const [countValue, setCountValue] = useState("—");
    const [loadingAction, setLoadingAction] = useState(null);
    const [status, setStatus]     = useState("idle");   // idle | success | error
    const [activeTab, setActiveTab] = useState(0);
    const [confirmAction, setConfirmAction] = useState(null);
    const [connectedAddress, setConnectedAddress] = useState("");

    // AlreadyExists inline hint state
    const [alreadyExistsId, setAlreadyExistsId] = useState(null);

    const confirmTimer = useRef(null);
    useEffect(() => () => { if (confirmTimer.current) clearTimeout(confirmTimer.current); }, []);

    const setField = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        // Clear the AlreadyExists hint if user changes the ID
        if (name === "id") setAlreadyExistsId(null);
    };

    const runAction = useCallback(async (action) => {
        setIsBusy(true);
        setAlreadyExistsId(null);
        try {
            const result = await action();
            setOutput(toOutput(result ?? "✅ Transaction confirmed — no return value."));
            setStatus("success");
        } catch (error) {
            const known = parseContractError(error);
            if (known) {
                setOutput(`❌ Contract Error #${known.code}: ${known.label}\n\n${known.hint}`);
                if (known.code === 3) setAlreadyExistsId(form.id.trim()); // trigger inline helper
            } else {
                setOutput(error?.message || String(error));
            }
            setStatus("error");
        } finally {
            setIsBusy(false);
        }
    }, [form.id]);

    const withLoading = (key, fn) => async () => {
        setLoadingAction(key);
        await fn();
        setLoadingAction(null);
    };

    const handleDestructive = (key, fn) => () => {
        if (confirmAction === key) {
            clearTimeout(confirmTimer.current);
            setConfirmAction(null);
            fn();
        } else {
            setConfirmAction(key);
            confirmTimer.current = setTimeout(() => setConfirmAction(null), 3000);
        }
    };

    // ── Actions ──
    const onConnect = withLoading("connect", () => runAction(async () => {
        const user = await checkConnection();
        if (user) {
            setConnectedAddress(user.publicKey);
            setForm((prev) => ({ ...prev, owner: prev.owner || user.publicKey }));
        }
        return user
            ? `Connected: ${user.publicKey}`
            : "Freighter not connected or access denied.";
    }));

    const onUpload = withLoading("upload", () => runAction(async () => {
        try {
            await uploadDoc({
                id: form.id.trim(), owner: form.owner.trim(), title: form.title.trim(),
                docHash: form.docHash.trim(), docType: form.docType.trim(), fileSize: form.fileSize.trim(),
            });
            return "✅ Successfully uploaded new document.";
        } catch (error) {
            const known = parseContractError(error);
            if (known?.code === 3) {
                // Auto-fallback: If AlreadyExists, we silently update instead
                await updateDoc({
                    id: form.id.trim(), 
                    owner: form.owner.trim(),
                    newHash: form.docHash.trim() || form.newHash.trim(),
                    newSize: form.fileSize.trim() || form.newSize.trim(),
                });
                return "🔄 Document already existed. Successfully Updated version instead!";
            }
            // If it's a different error, throw to the main error handler
            throw error;
        }
    }));

    const onShare = withLoading("share", () => runAction(async () => shareDoc({
        id: form.id.trim(), owner: form.owner.trim(), sharedWith: form.sharedWith.trim(),
    })));

    const onRevoke = handleDestructive("revoke", withLoading("revoke", () => runAction(async () => revokeAccess({
        id: form.id.trim(), owner: form.owner.trim(), revokedFrom: form.revokedFrom.trim(),
    }))));

    const onUpdate = withLoading("update", () => runAction(async () => updateDoc({
        id: form.id.trim(), owner: form.owner.trim(),
        newHash: form.newHash.trim() || form.docHash.trim(),
        newSize: form.newSize.trim() || form.fileSize.trim(),
    })));

    const onGet   = withLoading("get",      () => runAction(async () => getDoc(form.id.trim())));
    const onList  = withLoading("listDocs", () => runAction(async () => listDocs()));
    const onCount = withLoading("count",    () => runAction(async () => {
        const value = await getDocCount();
        setCountValue(String(value));
        return { count: value };
    }));

    /** Auto-generate a new unique ID and update the form */
    const generateId = () => {
        const newId = genUniqueId();
        setForm((prev) => ({ ...prev, id: newId }));
        setAlreadyExistsId(null);
    };

    /** Switch to Update Version tab action */
    const switchToUpdate = () => setActiveTab(0); // stays on Upload tab, user scrolls to Update btn

    // ── Derived ──
    const docTypeKey = form.docType.trim().toLowerCase();
    const badgeClass = ["pdf", "doc", "img"].includes(docTypeKey) ? docTypeKey : "default";
    const fileIcon   = FILE_TYPE_ICONS[docTypeKey] || "📎";
    const isConnected  = connectedAddress.length > 0;
    const truncAddr    = connectedAddress
        ? connectedAddress.slice(0, 6) + "…" + connectedAddress.slice(-4)
        : "";
    const btnClass = (key, extra = "") =>
        [extra, loadingAction === key ? "btn-loading" : ""].filter(Boolean).join(" ").trim();
    const outputIsEmpty = output === "Ready.";

    // ── Render ──
    return (
        <main className="app">
            {/* ── Back to Landing ── */}
            <div className="app-topbar">
                <button
                    id="btn-back"
                    type="button"
                    className="btn-back"
                    onClick={onBack}
                    aria-label="Back to landing page"
                >
                    ← Home
                </button>
            </div>

            {/* ── Wallet Status Bar ── */}
            <div className="wallet-status-bar" role="banner">
                <div className="wallet-status-left">
                    <span className={`status-dot ${isConnected ? "connected" : "disconnected"}`} aria-hidden="true" />
                    {isConnected ? (
                        <>
                            <span className="wallet-addr" title={connectedAddress}>{truncAddr}</span>
                            <span className="connected-badge">Connected</span>
                        </>
                    ) : (
                        <span className="wallet-addr">No wallet connected</span>
                    )}
                </div>
                <span className="doc-count" aria-label={`Total documents: ${countValue}`}>
                    📂 {countValue} docs
                </span>
                <button
                    id="btn-connect"
                    type="button"
                    className={btnClass("connect")}
                    onClick={onConnect}
                    disabled={isBusy}
                >
                    {isConnected ? "⟳ Reconnect" : "⚡ Connect Freighter"}
                </button>
            </div>

            {/* ── Hero ── */}
            <section className="hero" aria-label="Application header">
                <p className="hero-badge">Stellar Soroban · Project 18</p>
                <span className="hero-icon" aria-hidden="true">🗂</span>
                <h1>Document Sharing</h1>
                <p className="subtitle">
                    Upload, share, version, and manage document metadata
                    securely on the Stellar blockchain.
                </p>
            </section>

            {/* ── Tab Navigation ── */}
            <nav className="tab-nav" role="tablist" aria-label="Application sections">
                {TABS.map(({ label, icon }, i) => (
                    <button
                        key={label}
                        id={`tab-${label.toLowerCase()}`}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === i}
                        className={`tab-btn ${activeTab === i ? "active" : ""}`}
                        onClick={() => setActiveTab(i)}
                    >
                        {icon} {label}
                    </button>
                ))}
            </nav>

            {/* ── Tab: Upload ── */}
            {activeTab === 0 && (
                <section className="card" role="tabpanel">
                    <div className="card-header">
                        <span className="card-icon" aria-hidden="true">📤</span>
                        <h2>Upload Document</h2>
                    </div>

                    <div className="form-grid">
                        {/* Document ID with inline error hint */}
                        <div className="form-group">
                            <label htmlFor="docId">Document ID</label>
                            <div className="input-with-action">
                                <input
                                    id="docId"
                                    name="id"
                                    value={form.id}
                                    onChange={setField}
                                    placeholder="doc1"
                                    autoComplete="off"
                                    spellCheck="false"
                                    className={alreadyExistsId === form.id.trim() ? "input-error" : ""}
                                />
                                <button
                                    type="button"
                                    id="btn-gen-id"
                                    className="btn-gen-id"
                                    onClick={generateId}
                                    title="Generate a unique document ID"
                                    tabIndex={0}
                                >
                                    🎲
                                </button>
                            </div>
                            {alreadyExistsId === form.id.trim() ? (
                                <div className="inline-error-hint">
                                    <span>⚠️</span>
                                    <span>
                                        ID <code>"{form.id}"</code> is already on-chain.&nbsp;
                                        <button
                                            type="button"
                                            className="link-btn"
                                            onClick={generateId}
                                        >
                                            Generate a new ID
                                        </button>
                                        &nbsp;or use&nbsp;
                                        <button
                                            type="button"
                                            className="link-btn"
                                            onClick={switchToUpdate}
                                        >
                                            Update Version
                                        </button>
                                        &nbsp;to replace the hash.
                                    </span>
                                </div>
                            ) : (
                                <span className="helper">Unique identifier · click 🎲 for a random one</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="owner">Owner Address</label>
                            <input
                                id="owner"
                                name="owner"
                                value={form.owner}
                                onChange={setField}
                                placeholder="G..."
                                autoComplete="off"
                                spellCheck="false"
                            />
                            <span className="helper">Auto-filled on wallet connect</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="title">Document Title</label>
                            <input
                                id="title"
                                name="title"
                                value={form.title}
                                onChange={setField}
                                placeholder="My Document"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="docType">
                                Type&nbsp;
                                <span className={`file-type-badge ${badgeClass}`}>
                                    {fileIcon} {form.docType || "---"}
                                </span>
                            </label>
                            <input
                                id="docType"
                                name="docType"
                                value={form.docType}
                                onChange={setField}
                                placeholder="pdf · doc · img"
                                autoComplete="off"
                            />
                            <span className="helper">Supported: pdf, doc, img</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="docHash">Document Hash</label>
                            <input
                                id="docHash"
                                name="docHash"
                                value={form.docHash}
                                onChange={setField}
                                placeholder="IPFS CID or content hash"
                                spellCheck="false"
                            />
                            <span className="helper">IPFS CID or content hash</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="fileSize">File Size (bytes)</label>
                            <input
                                id="fileSize"
                                name="fileSize"
                                value={form.fileSize}
                                onChange={setField}
                                type="number"
                                min="1"
                            />
                            <span className="helper">Must be &gt; 0</span>
                        </div>
                    </div>

                    <div className="actions">
                        <button
                            id="btn-upload"
                            type="button"
                            className={btnClass("upload")}
                            onClick={onUpload}
                            disabled={isBusy}
                        >
                            📤 Upload Document
                        </button>
                        <button
                            id="btn-update"
                            type="button"
                            className={`btn-secondary ${btnClass("update")}`}
                            onClick={onUpdate}
                            disabled={isBusy}
                        >
                            🔄 Update Version
                        </button>
                    </div>
                </section>
            )}

            {/* ── Tab: Sharing ── */}
            {activeTab === 1 && (
                <section className="card" role="tabpanel">
                    <div className="card-header">
                        <span className="card-icon" aria-hidden="true">👥</span>
                        <h2>Sharing Controls</h2>
                    </div>

                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="shareDocId">Document ID</label>
                            <input id="shareDocId" name="id" value={form.id} onChange={setField} placeholder="doc1" spellCheck="false" />
                        </div>
                        <div className="form-group">
                            <label htmlFor="ownerShare">Owner Address</label>
                            <input id="ownerShare" name="owner" value={form.owner} onChange={setField} placeholder="G..." spellCheck="false" />
                        </div>
                        <div className="form-group">
                            <label htmlFor="sharedWith">Share With Address</label>
                            <input id="sharedWith" name="sharedWith" value={form.sharedWith} onChange={setField} placeholder="G..." spellCheck="false" />
                            <span className="helper">Stellar address to grant read access</span>
                        </div>
                        <div className="form-group">
                            <label htmlFor="revokedFrom">Revoke From Address</label>
                            <input id="revokedFrom" name="revokedFrom" value={form.revokedFrom} onChange={setField} placeholder="G..." spellCheck="false" />
                            <span className="helper">Stellar address to remove access from</span>
                        </div>
                        <div className="form-group">
                            <label htmlFor="newHash">New Hash (for update)</label>
                            <input id="newHash" name="newHash" value={form.newHash} onChange={setField} placeholder="Updated IPFS CID" spellCheck="false" />
                        </div>
                        <div className="form-group">
                            <label htmlFor="newSize">New Size (for update)</label>
                            <input id="newSize" name="newSize" value={form.newSize} onChange={setField} type="number" min="1" />
                        </div>
                    </div>

                    <div className="actions">
                        <button
                            id="btn-share"
                            type="button"
                            className={`btn-share ${btnClass("share")}`}
                            onClick={onShare}
                            disabled={isBusy}
                        >
                            🔗 Share Document
                        </button>
                        <button
                            id="btn-revoke"
                            type="button"
                            className={`btn-revoke ${btnClass("revoke")}`}
                            onClick={onRevoke}
                            disabled={isBusy && loadingAction !== "revoke"}
                            aria-live="polite"
                        >
                            {confirmAction === "revoke" ? "⚠️ Confirm Revoke?" : "🚫 Revoke Access"}
                        </button>
                    </div>
                </section>
            )}

            {/* ── Tab: Browse ── */}
            {activeTab === 2 && (
                <section className="card" role="tabpanel">
                    <div className="card-header">
                        <span className="card-icon" aria-hidden="true">🔍</span>
                        <h2>Document Browser</h2>
                    </div>

                    <div className="form-group" style={{ marginBottom: "1.25rem" }}>
                        <label htmlFor="browseId">Document ID</label>
                        <input
                            id="browseId"
                            name="id"
                            value={form.id}
                            onChange={setField}
                            placeholder="Enter document ID…"
                            spellCheck="false"
                        />
                        <span className="helper">Enter a document ID to fetch its details</span>
                    </div>

                    <div className="query-row">
                        <button id="btn-get"   type="button" className={`btn-ghost ${btnClass("get")}`}      onClick={onGet}   disabled={isBusy}>📄 Get Document</button>
                        <button id="btn-list"  type="button" className={`btn-ghost ${btnClass("listDocs")}`} onClick={onList}  disabled={isBusy}>📋 List All</button>
                        <button id="btn-count" type="button" className={`btn-ghost ${btnClass("count")}`}    onClick={onCount} disabled={isBusy}>🔢 Get Count</button>
                    </div>
                </section>
            )}

            {/* ── Output Panel ── */}
            <section className={`output-panel ${status}`} aria-live="polite" aria-label="Output">
                <h2>
                    <span aria-hidden="true">
                        {status === "success" ? "✅" : status === "error" ? "❌" : "📋"}
                    </span>
                    {status === "success" ? "Result" : status === "error" ? "Error" : "Output"}
                </h2>
                {outputIsEmpty ? (
                    <div className="empty-state">
                        Connect your wallet and perform an action to see results here.
                    </div>
                ) : (
                    <pre id="output" role="log">{output}</pre>
                )}
            </section>
        </main>
    );
}