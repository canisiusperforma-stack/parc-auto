import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import useTheme from '../../hooks/useTheme.js';
import { Icon } from '../../components/Icons.jsx';

const SERVICES = [
  { icon: 'car', title: 'Location de véhicules', text: 'Une flotte variée (citadines, SUV, utilitaires, minibus) pour tous vos besoins de déplacement, courte ou longue durée.', tag: 'Flotte' },
  { icon: 'user', title: 'Mise à disposition avec chauffeur', text: 'Conducteurs qualifiés pour vos missions professionnelles, transferts et déplacements en toute sérénité.', tag: 'Confort' },
  { icon: 'calendar', title: 'Réservation en ligne simplifiée', text: 'Demande, validation et suivi de vos réservations en quelques clics, avec recommandation intelligente de véhicules.', tag: 'Digital' },
  { icon: 'receipt', title: 'Facturation & contrats transparents', text: 'Devis, contrats de mise à disposition, factures et reçus de paiement générés et suivis automatiquement.', tag: 'Gestion' },
  { icon: 'wrench', title: 'Flotte entretenue & sécurisée', text: 'Suivi des entretiens, assurances, contrôles techniques et alertes pour des véhicules toujours opérationnels.', tag: 'Sécurité' },
  { icon: 'spark', title: 'Pilotage intelligent (IA)', text: 'Assistant, recommandations, prévisions de demande et alertes prédictives pour optimiser vos opérations.', tag: 'IA' },
];

const STEPS = [
  { n: '01', title: 'Consultez les services', text: 'Découvrez nos offres de location, mise à disposition et services de gestion adaptés à vos besoins.' },
  { n: '02', title: 'Réservez en ligne', text: 'Connectez-vous à votre espace pour choisir vos dates, votre véhicule et soumettre votre demande.' },
  { n: '03', title: 'Partez en toute confiance', text: 'Validation, contrat, prise en charge et suivi : tout est centralisé jusqu’au retour du véhicule.' },
];

const STATS = [
  { value: '24/7', label: 'Accès à l’espace client' },
  { value: '100%', label: 'Suivi digitalisé' },
  { value: 'IA', label: 'Aide & recommandations' },
  { value: 'Pro', label: 'Service & conformité' },
];

export default function Landing() {
  const { user, loading } = useAuth();
  const { theme, toggle } = useTheme();

  if (loading) return <p className="muted center-screen">Chargement…</p>;
  if (user) return <Navigate to="/app" replace />;

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-container landing-header-inner">
          <Link to="/" className="landing-brand">
            <span className="brand-mark"><Icon name="car" size={20} /></span>
            <span>Parc<strong>Auto</strong></span>
          </Link>
          <nav className="landing-nav">
            <a href="#services">Services</a>
            <a href="#fonctionnement">Fonctionnement</a>
            <a href="#avantages">Avantages</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="landing-actions">
            <button type="button" className="icon-btn theme-btn" onClick={toggle} aria-label="Changer de thème">
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
            </button>
            <Link to="/login" className="btn btn-ghost">Connexion</Link>
            <Link to="/register" className="btn btn-primary">Créer un compte</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-bg" aria-hidden="true"><span /><span /><span /></div>
          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <p className="landing-eyebrow"><Icon name="spark" size={14} /> Plateforme intelligente de gestion & réservation</p>
              <h1>La mobilité de votre parc, <span>simplifiée et maîtrisée.</span></h1>
              <p className="landing-lead">Réservez des véhicules, suivez vos missions, gérez contrats et factures, et pilotez votre flotte avec des outils modernes et intelligents — le tout sur une seule plateforme.</p>
              <div className="landing-hero-actions">
                <Link to="/register" className="btn btn-primary btn-lg">Créer un compte <Icon name="arrowRight" size={18} /></Link>
                <Link to="/login" className="btn btn-ghost btn-lg">Se connecter</Link>
              </div>
              <ul className="landing-stats">
                {STATS.map((s) => (
                  <li key={s.label}><strong>{s.value}</strong><span>{s.label}</span></li>
                ))}
              </ul>
            </div>
            <div className="landing-hero-visual">
              <div className="landing-showcase card">
                <div className="landing-showcase-top">
                  <span className="badge badge-green">Disponible</span>
                  <span className="muted">Réservation rapide</span>
                </div>
                <div className="landing-showcase-car">
                  <div className="landing-car-icon"><Icon name="car" size={42} /></div>
                  <div>
                    <strong>Véhicules pour chaque besoin</strong>
                    <p className="muted">Citadine · Berline · SUV · Utilitaire · Minibus</p>
                  </div>
                </div>
                <div className="landing-showcase-list">
                  <div><Icon name="check" size={16} /> Réservation & validation en ligne</div>
                  <div><Icon name="check" size={16} /> Contrats, factures et reçus</div>
                  <div><Icon name="check" size={16} /> Suivi, alertes et assistance IA</div>
                </div>
                <Link to="/register" className="btn btn-primary btn-block">Commencer</Link>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="landing-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <p className="landing-eyebrow">Nos services</p>
              <h2>Des offres complètes pour vos déplacements et votre flotte</h2>
              <p className="muted">Des services pensés pour les particuliers, les équipes et les organisations — avec un suivi transparent de bout en bout.</p>
            </div>
            <div className="landing-grid">
              {SERVICES.map((s) => (
                <article key={s.title} className="landing-service-card">
                  <div className="landing-service-icon"><Icon name={s.icon} size={22} /></div>
                  <span className="landing-tag">{s.tag}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="fonctionnement" className="landing-section landing-section-alt">
          <div className="landing-container">
            <div className="landing-section-head">
              <p className="landing-eyebrow">Comment ça marche</p>
              <h2>Un parcours simple, du choix à la mission</h2>
            </div>
            <div className="landing-steps">
              {STEPS.map((s) => (
                <div key={s.n} className="landing-step">
                  <div className="landing-step-n">{s.n}</div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="avantages" className="landing-section">
          <div className="landing-container landing-benefits">
            <div>
              <p className="landing-eyebrow">Pourquoi nous choisir</p>
              <h2>Plus qu’une réservation : un vrai pilotage</h2>
              <ul className="landing-benefit-list">
                <li><Icon name="check" size={18} /> <span><strong>Centralisation</strong> — réservations, véhicules, conducteurs, factures et contrats au même endroit.</span></li>
                <li><Icon name="check" size={18} /> <span><strong>Transparence</strong> — suivi des statuts, documents imprimables/PDF et historique clair.</span></li>
                <li><Icon name="shield" size={18} /> <span><strong>Fiabilité</strong> — contrôles de disponibilité, conformité (assurance, CT, permis) et alertes.</span></li>
                <li><Icon name="spark" size={18} /> <span><strong>Intelligence</strong> — recommandations, prévisions, santé de flotte et automatisations.</span></li>
              </ul>
            </div>
            <div className="landing-cta-card">
              <h3>Prêt à gérer vos réservations ?</h3>
              <p className="muted">Connectez-vous à votre espace pour réserver un véhicule, suivre vos demandes et accéder à vos documents.</p>
              <div style={{ display: 'grid', gap: '.5rem' }}>
                <Link to="/register" className="btn btn-primary btn-block btn-lg">Créer un compte</Link>
                <Link to="/login" className="btn btn-ghost btn-block">Se connecter</Link>
              </div>
              <p className="landing-cta-note">Accès sécurisé · Rôles & permissions · Suivi en temps réel</p>
            </div>
          </div>
        </section>

        <section id="contact" className="landing-section landing-section-alt">
          <div className="landing-container landing-contact">
            <div>
              <p className="landing-eyebrow">Contact</p>
              <h2>Besoin d’informations ou d’un accès ?</h2>
              <p className="muted">Contactez l’administrateur de la plateforme pour créer votre compte, obtenir un devis ou en savoir plus sur nos services de gestion et de location.</p>
            </div>
            <div className="landing-contact-cards">
              <div className="landing-contact-item"><Icon name="mail" size={18} /><div><strong>Email</strong><span className="muted">contact@parc-auto.local</span></div></div>
              <div className="landing-contact-item"><Icon name="phone" size={18} /><div><strong>Téléphone</strong><span className="muted">+261 00 00 000 00</span></div></div>
              <div className="landing-contact-item"><Icon name="pin" size={18} /><div><strong>Adresse</strong><span className="muted">Antananarivo, Madagascar</span></div></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="landing-brand"><span className="brand-mark"><Icon name="car" size={18} /></span><span>Parc<strong>Auto</strong></span></div>
          <p className="muted">Plateforme de gestion et de réservation de parc automobile.</p>
          <p className="muted">© {new Date().getFullYear()} ParcAuto. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
