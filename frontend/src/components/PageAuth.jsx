import { Link } from 'react-router-dom';
import Marque from './Marque.jsx';
import '../styles/auth.css';

export default function PageAuth({ titre, sousTitre, children, pied }) {
  return (
    <div className="auth-page">
      <section className="auth-panneau">
        <div className="auth-panneau-haut">
          <Link to="/" className="auth-logo">
            <Marque taille={40} bleu />
            <span className="auth-logo-texte">
              <strong>CashPilot</strong>
              <small>Gestion de trésorerie</small>
            </span>
          </Link>
        </div>

        <main className="auth-form-zone">
          <div className="auth-entete">
            <h2>{titre}</h2>
            {sousTitre && <p className="auth-soustitre">{sousTitre}</p>}
          </div>

          <div className="auth-corps">{children}</div>
          {pied && <div className="auth-pied">{pied}</div>}
        </main>

        <div className="auth-retour">
          <Link to="/">← Retour à l'accueil</Link>
        </div>
      </section>

      <section className="auth-visuel" aria-label="Présentation de CashPilot">
        <div className="auth-visuel-contenu">
          <p className="auth-accroche">
            <span className="auth-accroche-or">Relancez vos clients,</span>
            <span className="auth-accroche-nuit">sécurisez votre cash.</span>
          </p>
          <div className="auth-filet" aria-hidden="true" />
          <div className="auth-attentes">
            <strong>Ce qui vous attend :</strong>
            <ul>
              <li>Relances automatiques par email et WhatsApp, sans y penser</li>
              <li>Trésorerie prévue à 30, 60 et 90 jours. Alertes avant le découvert</li>
              <li>Qui vous doit le plus, et depuis quand, d'un coup d'œil</li>
            </ul>
            <p className="auth-attentes-fin">Connectez-vous pour retrouver vos chiffres.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
