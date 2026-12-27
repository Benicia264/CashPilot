import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Lock, Users } from 'lucide-react';
import Marque from '../components/Marque.jsx';
import ApercuProduit from '../components/ApercuProduit.jsx';
import '../styles/landing.css';

// Animations pointeur fines uniquement, et jamais si l'utilisateur préfère le mouvement réduit
const pointeurFinActif = () =>
  window.matchMedia('(pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Bouton magnétique : glisse légèrement vers le curseur, revient en douceur au départ
function LienMagnetique({ to, className, children }) {
  const ref = useRef(null);

  const bouge = (evenement) => {
    const element = ref.current;
    if (!element || !pointeurFinActif()) return;
    const rect = element.getBoundingClientRect();
    const x = Math.max(-14, Math.min(14, (evenement.clientX - (rect.left + rect.width / 2)) * 0.35));
    const y = Math.max(-10, Math.min(10, (evenement.clientY - (rect.top + rect.height / 2)) * 0.35));
    element.style.transform = `translate(${x}px, ${y}px)`;
  };

  const reinitialise = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <Link
      ref={ref}
      to={to}
      className={className}
      onMouseMove={bouge}
      onMouseLeave={reinitialise}
      onBlur={reinitialise}
    >
      {children}
    </Link>
  );
}

export default function LandingPage() {
  const racineRef = useRef(null);

  // Cartes inclinables : rotation 3D douce qui suit le curseur sur les éléments [data-tilt]
  useEffect(() => {
    if (!pointeurFinActif()) return undefined;
    const elements = racineRef.current?.querySelectorAll('[data-tilt]') ?? [];
    const nettoyages = [];

    elements.forEach((element) => {
      const bouge = (evenement) => {
        const rect = element.getBoundingClientRect();
        const px = (evenement.clientX - rect.left) / rect.width - 0.5;
        const py = (evenement.clientY - rect.top) / rect.height - 0.5;
        element.style.transform =
          `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) ` +
          `rotateY(${(px * 9).toFixed(2)}deg) translateY(-4px)`;
      };
      const reinitialise = () => {
        element.style.transform = '';
      };
      element.addEventListener('pointermove', bouge);
      element.addEventListener('pointerleave', reinitialise);
      nettoyages.push(() => {
        element.removeEventListener('pointermove', bouge);
        element.removeEventListener('pointerleave', reinitialise);
        element.style.transform = '';
      });
    });

    return () => nettoyages.forEach((nettoyage) => nettoyage());
  }, []);

  return (
    <div className="landing" ref={racineRef}>
      <div className="l-hero-ecran">
      {/* ---------- En-tête bleu marine, aligné sur les pages d'authentification ---------- */}
      <header className="l-entete"> 
        <div className="l-conteneur l-entete-contenu"> 
          <Link to="/" className="l-logo">
            <Marque taille={36} bleu />
            <span className="l-logo-texte">
              <strong>CashPilot</strong>
              <small>Gestion de trésorerie</small>
            </span>
          </Link> 

          <nav className="l-nav" aria-label="Sections de la page"> 
            <a href="#fonctions">Fonctionnalités</a> 
            <a href="#etapes">Comment ça marche</a> 
            <a href="#donnees">Vos données</a> 
          </nav> 

          <div className="l-actions"> 
            <Link className="l-lien" to="/connexion"> 
              Se connecter 
            </Link> 
            <LienMagnetique className="bouton bouton-accent" to="/inscription">
              Créer mon compte
            </LienMagnetique>
          </div> 
        </div> 
      </header> 

      {/* ---------- Hero plein écran façon connexion ---------- */}
        <section className="l-hero">
          <div className="l-hero-panneau">
              <p className="l-surtitre">Trésorerie des PME · Montants en FCFA</p>

              <h1>
                <span className="l-accroche-bleu">Relancez vos clients,</span>
                <span className="l-accroche-clair">sécurisez votre cash.</span>
              </h1>
              <div className="l-hero-filet" aria-hidden="true" />
              <p className="l-chapeau">
                Vos factures en retard ne devraient plus dicter votre trésorerie. CashPilot suit
                qui vous doit, relance vos clients par email et WhatsApp, et vous prévient avant
                que le découvert n'arrive — à 30, 60 et 90 jours.
              </p> 
              <div className="l-actions-hero"> 
                <LienMagnetique className="bouton bouton-accent bouton-grand" to="/inscription">
                  Créer mon compte
                </LienMagnetique>
                <Link className="bouton bouton-secondaire bouton-grand" to="/connexion"> 
                  Se connecter 
                </Link> 
              </div> 
              <p className="l-note">Votre première facture suffit pour démarrer.</p>
            </div>

          <div className="l-hero-apercu">
              <ApercuProduit />
            </div>
        </section>
      </div>

      <main>
        {/* ---------- Bento Grid Fonctionnalités ---------- */}
        <section id="fonctions" className="l-fonctions"> 
          <div className="l-conteneur"> 
            <div className="l-intro"> 
              <h2>Tout pour veiller sur votre cash, rien de superflu.</h2>
              <p>
                Une entreprise peut vendre tous les jours… et manquer d'argent à la fin du mois :
                les clients paient en retard, les charges, elles, tombent à date fixe. CashPilot
                rassemble tout au même endroit et vous prévient avant qu'il ne soit trop tard.
              </p>
            </div> 

            <div className="l-bento"> 
              <article className="l-tuile l-tuile-large" data-tilt>
                <div>
                  <h3>Qui vous doit, et depuis quand — d'un coup d'œil</h3>
                  <p>
                    Fini le tableur à jour le dimanche soir : chaque facture reçoit son statut
                    automatiquement, en attente, en retard, payée ou annulée.
                  </p>
                </div>
                <div className="l-tuile-visuel"> 
                  <div className="mv-ligne"> 
                    <span className="mv-initiale">B</span> 
                    <div> 
                      <span className="mv-nom">Boulangerie Ngoma</span> 
                      <span className="mv-sous">2 factures</span> 
                    </div> 
                    <div className="mv-droite"> 
                      <span className="mv-montant">1 000 000 FCFA</span> 
                      <span className="badge badge-retard">100 jours de retard</span> 
                    </div> 
                  </div> 
                  <div className="mv-ligne"> 
                    <span className="mv-initiale">C</span> 
                    <div> 
                      <span className="mv-nom">Cabinet Okemba</span> 
                      <span className="mv-sous">2 factures</span> 
                    </div> 
                    <div className="mv-droite"> 
                      <span className="mv-montant">750 000 FCFA</span> 
                      <span className="badge badge-retard">40 jours de retard</span> 
                    </div> 
                  </div> 
                </div> 
              </article> 

              <article className="l-tuile" data-tilt>
                <div>
                  <h3>Relances prêtes en un clic</h3>
                  <p>
                    Le message WhatsApp est déjà rédigé — montant exact, retard exact. Vous
                    relisez, vous envoyez.
                  </p>
                </div>
                <div className="l-tuile-visuel"> 
                  <div className="mv-message"> 
                    <p className="mv-message-titre">Prêt à envoyer à Cabinet Okemba</p> 
                    <p className="mv-message-texte"> 
                      Bonjour Cabinet Okemba, la facture T-003 de 750 000 FCFA est impayée depuis 40 jours. 
                    </p> 
                    <span className="mv-message-bouton">Ouvrir dans WhatsApp</span> 
                  </div> 
                </div> 
              </article> 
            </div> 
          </div> 
        </section> 

        {/* ---------- Étapes ---------- */}
        <section id="etapes" className="l-etapes"> 
          <div className="l-conteneur"> 
            <h2>Prêt en trois étapes, promis.</h2>
            <ol className="l-etapes-liste">
              <li data-tilt>
                <h3>Créez votre compte</h3>
                <p>Présentez votre entreprise, ajoutez vos clients — deux minutes, pas plus.</p>
              </li>
              <li data-tilt>
                <h3>Enregistrez vos factures</h3>
                <p>Vos factures et vos paiements, au fil de l'eau, sans y penser deux fois.</p>
              </li>
              <li data-tilt>
                <h3>Laissez CashPilot veiller</h3>
                <p>Statuts, relances et prévisions se mettent à jour tout seuls, pour vous.</p>
              </li>
            </ol>
          </div> 
        </section> 

        {/* ---------- Sécurité ---------- */}
        <section id="donnees" className="l-donnees"> 
          <div className="l-conteneur"> 
            <h2>Vos chiffres restent les vôtres.</h2>
            <p className="l-donnees-chapeau">
              Votre trésorerie raconte votre entreprise. CashPilot la garde pour vous — et pour
              vous seuls.
            </p>
            <div className="l-donnees-liste">
              <div data-tilt>
                <span className="l-donnees-icone">
                  <Lock size={20} />
                </span>
                <h3>Chaque entreprise, son espace</h3>
                <p>Vos données sont cloisonnées par entreprise : personne d'autre ne les voit.</p>
              </div>
              <div data-tilt>
                <span className="l-donnees-icone">
                  <Users size={20} />
                </span>
                <h3>Trois rôles, des accès maîtrisés</h3>
                <p>Propriétaire, gestionnaire, lecteur : chacun voit ce qu'il doit voir, le lecteur consulte sans toucher.</p>
              </div>
              <div data-tilt>
                <span className="l-donnees-icone">
                  <KeyRound size={20} />
                </span>
                <h3>Des accès chiffrés</h3>
                <p>Connexions et données de trésorerie sont chiffrées, du premier clic au dernier rapport.</p>
              </div>
            </div>
          </div> 
        </section> 

        {/* ---------- CTA Final ---------- */}
        <section className="l-final"> 
          <div className="l-conteneur"> 
            <h2>La trésorerie sereine commence par une facture.</h2>
            <p>Créez votre compte, ajoutez la première — CashPilot s'occupe du reste.</p>
            <div className="l-actions-hero">
              <LienMagnetique className="bouton bouton-accent bouton-grand" to="/inscription">
                Créer mon compte
              </LienMagnetique>
            </div>
          </div> 
        </section> 
      </main> 

      <footer className="l-pied"> 
        <div className="l-conteneur l-pied-contenu"> 
          <span>© {new Date().getFullYear()} CashPilot</span> 
          <span className="l-pied-liens"> 
            <Link to="/connexion">Se connecter</Link> 
            <Link to="/inscription">Créer un compte</Link> 
          </span> 
        </div> 
      </footer> 
    </div> 
  ); 
}