import { useEffect, useState } from "react";
import products from "./data/products.json";
import "./App.css";

const LEVELS = [
  { id: "debutant", label: "Débutant" },
  { id: "regulier", label: "Régulier" },
  { id: "expert", label: "Expert" },
];
const REVIEW_FILTERS = [{ id: "all", label: "Tous" }, ...LEVELS];
const FONT_STEPS = [100, 115, 130];
const PRODUCT_LABELS = { simple: "🧦 Chaussettes", technical: "🚲 Vélo Gravel" };

const eur = (n) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const sizeValue = (s) => (typeof s === "string" ? s : s.size);
const defaultSize = (p) =>
  sizeValue(typeof p.sizes[0] === "string" ? p.sizes[0] : (p.sizes[2] ?? p.sizes[0]));
const levelLabel = (id) => LEVELS.find((l) => l.id === id)?.label ?? id;

export default function App() {
  const [selectedId, setSelectedId] = useState(products[0].id);
  const [sportLevel, setSportLevel] = useState("debutant");
  const [cleanMode, setCleanMode] = useState(false); // anti-surcharge cognitive
  const [fontScale, setFontScale] = useState(FONT_STEPS[0]);
  const [sizeByProduct, setSizeByProduct] = useState({});
  const [selectedPackId, setSelectedPackId] = useState("pack-3");
  const [reviewFilter, setReviewFilter] = useState("all");
  const [cartCount, setCartCount] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const product = products.find((p) => p.id === selectedId) ?? products[0];
  const selectedSize = sizeByProduct[product.id] ?? defaultSize(product);
  const isSimple = product.profile === "simple";
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  // Le texte agrandi doit passer par la racine : le CSS est en rem.
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
    return () => {
      document.documentElement.style.fontSize = "";
    };
  }, [fontScale]);

  // Coupe la synthèse vocale si on quitte la page.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const stopSpeech = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const speakProduct = () => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${product.name}. ${product.audioSummary} ${product.levelDescriptions[sportLevel]}`
    );
    utterance.lang = "fr-FR";
    utterance.onend = utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const selectProduct = (id) => {
    stopSpeech();
    setSelectedId(id);
    setReviewFilter("all");
  };

  const filteredReviews =
    reviewFilter === "all"
      ? product.reviews
      : product.reviews.filter((r) => r.level === reviewFilter);
  const avgRating = product.reviews.length
    ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
    : null;

  const activePack = product.packs?.find((pk) => pk.id === selectedPackId) ?? product.packs?.[0];
  const displayPrice = isSimple && activePack ? activePack.unitPrice * activePack.quantity : product.basePrice;
  const addMain = () => setCartCount((c) => c + (isSimple && activePack ? activePack.quantity : 1));

  return (
    <div className={`page ${cleanMode ? "clean-mode" : ""}`}>
      <a className="skip-link" href="#contenu">Aller au contenu</a>

      <header className="topbar">
        <div className="switcher-group" role="group" aria-label="Produit testé">
          <span className="label">Produit testé :</span>
          {products.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === product.id ? "btn active" : "btn"}
              aria-pressed={item.id === product.id}
              onClick={() => selectProduct(item.id)}
            >
              {PRODUCT_LABELS[item.profile] ?? item.name}
            </button>
          ))}
        </div>

        <div className="switcher-group" role="group" aria-label="Niveau sportif">
          <span className="label">Niveau :</span>
          {LEVELS.map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              className={sportLevel === lvl.id ? "btn active" : "btn"}
              aria-pressed={sportLevel === lvl.id}
              onClick={() => setSportLevel(lvl.id)}
            >
              {lvl.label}
            </button>
          ))}
        </div>

        <div className="switcher-group" role="group" aria-label="Accessibilité">
          <button
            type="button"
            className={cleanMode ? "btn active" : "btn"}
            aria-pressed={cleanMode}
            onClick={() => setCleanMode((v) => !v)}
          >
            Lecture épurée
          </button>
          <button
            type="button"
            className="btn"
            aria-label={`Taille du texte : ${fontScale} %. Changer la taille`}
            onClick={() =>
              setFontScale((s) => FONT_STEPS[(FONT_STEPS.indexOf(s) + 1) % FONT_STEPS.length])
            }
          >
            Texte {fontScale}%
          </button>
          {canSpeak && (
            <button
              type="button"
              className={speaking ? "btn active" : "btn"}
              onClick={speaking ? stopSpeech : speakProduct}
            >
              {speaking ? "⏹ Arrêter la lecture" : "🔊 Écouter"}
            </button>
          )}
          <span className="cart-badge" role="status" aria-live="polite">
            🛒 Panier ({cartCount})
          </span>
        </div>
      </header>

      <main id="contenu" className={`product-layout layout-${product.profile}`}>
        <section className="hero-card" aria-labelledby="product-title">
          <img
            src={product.image}
            alt={product.name}
            className="product-img"
            width="900"
            height="320"
            decoding="async"
          />
          <div className="hero-info">
            <p className="category">
              {product.brand} · {product.category}
            </p>
            <h1 id="product-title">{product.name}</h1>
            <p className="subtitle">{product.shortPitch}</p>
            <p className="price">
              {eur(displayPrice)}
              {isSimple && activePack && activePack.quantity > 1 && (
                <small> ({eur(activePack.unitPrice)} / paire)</small>
              )}
            </p>

            <div className="smart-box" aria-live="polite">
              <strong>Adapté au profil {levelLabel(sportLevel)} :</strong>
              <p>{product.levelDescriptions[sportLevel]}</p>
            </div>

            <div className="block" role="group" aria-labelledby="size-title">
              <p className="block-title" id="size-title">
                {isSimple ? "Pointure :" : "Taille cadre :"}
              </p>
              <div className="chips">
                {product.sizes.map((s) => {
                  const val = sizeValue(s);
                  return (
                    <button
                      key={val}
                      type="button"
                      className={selectedSize === val ? "chip active" : "chip"}
                      aria-pressed={selectedSize === val}
                      onClick={() => setSizeByProduct((prev) => ({ ...prev, [product.id]: val }))}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
              <small className="helper">{product.sizeGuideTip}</small>
            </div>

            {isSimple && (
              <>
                <div className="block" role="group" aria-labelledby="pack-title">
                  <p className="block-title" id="pack-title">Choisir un format / lot :</p>
                  <div className="packs">
                    {product.packs.map((pk) => (
                      <button
                        key={pk.id}
                        type="button"
                        className={activePack?.id === pk.id ? "pack active" : "pack"}
                        aria-pressed={activePack?.id === pk.id}
                        onClick={() => setSelectedPackId(pk.id)}
                      >
                        <span>{pk.label}</span>
                        <strong>{eur(pk.unitPrice * pk.quantity)}</strong>
                        {pk.badge && <em className="badge">{pk.badge}</em>}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="info-banner">
                  <strong>🛡️ Résistance :</strong> {product.resistance.label} (note{" "}
                  {product.resistance.abrasionScore}/10) — {product.resistance.details}
                </div>
              </>
            )}

            <button type="button" className="cta-btn" onClick={addMain}>
              Ajouter au panier (taille {selectedSize})
            </button>
          </div>
        </section>

        {product.profile === "technical" && (
          <section className="tech-grid" aria-label="Informations techniques">
            <div className="card">
              <h2>⚙️ Spécifications techniques</h2>
              <ul>
                <li><strong>Cadre &amp; fourche :</strong> {product.specs.frame}</li>
                <li><strong>Transmission :</strong> {product.specs.drivetrain}</li>
                <li><strong>Freinage :</strong> {product.specs.brakes}</li>
                <li><strong>Dégagement pneus :</strong> {product.specs.tireClearance}</li>
                <li><strong>Poids indicatif :</strong> {product.specs.weightApprox}</li>
              </ul>
            </div>

            <div className="card">
              <h2>📐 Géométrie &amp; guide tailles</h2>
              <div className="table-wrap">
                <table className="geo-table">
                  <caption className="sr-only">Géométrie par taille de cadre</caption>
                  <thead>
                    <tr>
                      <th scope="col">Taille</th>
                      <th scope="col">Taille cycliste</th>
                      <th scope="col">Stack</th>
                      <th scope="col">Reach</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.sizes.map((row) => (
                      <tr key={row.size} className={selectedSize === row.size ? "highlight" : ""}>
                        <th scope="row">{row.size}</th>
                        <td>{row.height}</td>
                        <td>{row.stack}</td>
                        <td>{row.reach}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <h2>🔧 Atelier &amp; mise sur le terrain</h2>
              <p><strong>Atelier :</strong> {product.workshop.firstCheck} — {product.workshop.leadTime}</p>
              <p><strong>Terrains :</strong> {product.terrainProfile.surfaces.join(", ")}</p>
              <p><strong>Météo :</strong> {product.terrainProfile.weather}</p>
              <p><strong>Pratique :</strong> {product.terrainProfile.effort}</p>
            </div>
          </section>
        )}

        <section className="ecosystem-grid" aria-label="Écosystème du produit">
          <div className="card">
            <h2>♻️ Réparabilité &amp; Seconde Vie</h2>
            <p>
              <strong>Indice de réparabilité :</strong> {product.secondLife.repairabilityScore} / 10
            </p>
            <p>{product.secondLife.note}</p>
          </div>

          <div className="card">
            <h2>🎒 Accessoires conseillés</h2>
            <ul className="acc-list">
              {product.accessories.map((acc) => (
                <li key={acc.id}>
                  <div>
                    <strong>{acc.name}</strong> — <span>{eur(acc.price)}</span>
                    <p>{acc.reason}</p>
                  </div>
                  <button
                    type="button"
                    className="btn"
                    aria-label={`Ajouter ${acc.name} au panier`}
                    onClick={() => setCartCount((c) => c + 1)}
                  >
                    + Ajouter
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card reviews-section" aria-labelledby="reviews-title">
          <div className="reviews-header">
            <h2 id="reviews-title">
              💬 Avis sportifs
              {avgRating !== null && (
                <small className="avg"> {avgRating.toFixed(1)}/5 · {product.reviews.length} avis</small>
              )}
            </h2>
            <div className="chips" role="group" aria-label="Filtrer les avis par niveau">
              {REVIEW_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={reviewFilter === f.id ? "chip active" : "chip"}
                  aria-pressed={reviewFilter === f.id}
                  onClick={() => setReviewFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="reviews-list">
            {filteredReviews.length === 0 && <p>Aucun avis pour ce niveau pour le moment.</p>}
            {filteredReviews.map((rev) => (
              <article key={rev.id} className="review-item">
                <div className="review-top">
                  <strong>{rev.author}</strong>
                  <span className="pill">{rev.tag}</span>
                  <span role="img" aria-label={`${rev.rating} étoiles sur 5`}>
                    {"★".repeat(rev.rating)}
                  </span>
                </div>
                <p>{rev.comment}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
