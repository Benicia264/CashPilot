import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import PageAuth from '../components/PageAuth.jsx';

export default function ConnexionPage() {
  const { connecter } = useAuth();
  const naviguer = useNavigate();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const soumettre = async (e) => {
    e.preventDefault();
    setErreur('');
    setEnvoi(true);
    try {
      await connecter(email, motDePasse);
      naviguer('/app');
    } catch (err) {
      setErreur(err.message || "Identifiants incorrects.");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <PageAuth
      titre="Bon retour"
      sousTitre="Connectez-vous à votre espace CashPilot pour retrouver votre trésorerie."
      pied={
        <>
          Pas encore de compte ? <Link to="/inscription">Créer mon compte</Link>
        </>
      }
    >
      <form onSubmit={soumettre}>
        {erreur && (
          <div className="message-erreur" role="alert">
            {erreur}
          </div>
        )}

        <div className="champ">
          <label htmlFor="email">Email</label>
          <div className="champ-saisie">
            <Mail size={17} strokeWidth={1.9} />
            <input
              id="email"
              type="email"
              placeholder="vous@entreprise.com"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="champ">
          <label htmlFor="motDePasse">Mot de passe</label>
          <div className="champ-saisie">
            <Lock size={17} strokeWidth={1.9} />
            <input
              id="motDePasse"
              type="password"
              placeholder="••••••••••••"
              autoComplete="current-password"
              required
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
            />
          </div>
        </div>

        <button className="bouton bouton-principal bouton-bloc bouton-grand" disabled={envoi}>
          {envoi ? 'Connexion…' : 'Se connecter'}
        </button>

        <p className="auth-note">
          <ShieldCheck size={15} strokeWidth={2} />
          Accès sécurisé, vos données restent confidentielles
        </p>
      </form>
    </PageAuth>
  );
}
