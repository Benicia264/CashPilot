import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import PageAuth from '../components/PageAuth.jsx';

export default function InscriptionPage() {
  const { inscrire } = useAuth();
  const naviguer = useNavigate();
  const [formulaire, setFormulaire] = useState({
    entrepriseNom: '',
    nom: '',
    email: '',
    motDePasse: '',
  });
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const modifier = (champ) => (e) =>
    setFormulaire((precedent) => ({ ...precedent, [champ]: e.target.value }));

  const soumettre = async (e) => {
    e.preventDefault();
    setErreur('');
    setEnvoi(true);
    try {
      await inscrire(formulaire);
      naviguer('/app');
    } catch (err) {
      setErreur(err.message || "Impossible de créer le compte.");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <PageAuth
      titre="Créez votre compte"
      sousTitre="Votre entreprise, ses factures et ses premiers encaissements, en quelques minutes."
      pied={
        <>
          Déjà un compte ? <Link to="/connexion">Se connecter</Link>
        </>
      }
    >
      <form onSubmit={soumettre} className="formulaire-auth-moderne">
        {erreur && (
          <div className="message-erreur" role="alert">
            {erreur}
          </div>
        )}

        <div className="champ">
          <label htmlFor="entrepriseNom">Nom de l'entreprise</label>
          <div className="champ-saisie">
            <Building2 size={17} strokeWidth={1.9} />
            <input
              id="entrepriseNom"
              placeholder="Ex : Boulangerie Ngoma"
              required
              maxLength={150}
              value={formulaire.entrepriseNom}
              onChange={modifier('entrepriseNom')}
            />
          </div>
        </div>

        <div className="champ">
          <label htmlFor="nom">Votre nom complet</label>
          <div className="champ-saisie">
            <User size={17} strokeWidth={1.9} />
            <input
              id="nom"
              placeholder="Ex : Jean-Claude Itoua"
              autoComplete="name"
              required
              maxLength={150}
              value={formulaire.nom}
              onChange={modifier('nom')}
            />
          </div>
        </div>

        <div className="champ">
          <label htmlFor="email">Adresse email professionnelle</label>
          <div className="champ-saisie">
            <Mail size={17} strokeWidth={1.9} />
            <input
              id="email"
              type="email"
              placeholder="vous@entreprise.com"
              autoComplete="email"
              required
              value={formulaire.email}
              onChange={modifier('email')}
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
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={formulaire.motDePasse}
              onChange={modifier('motDePasse')}
            />
          </div>
          <span className="aide">Minimum 8 caractères sécurisés.</span>
        </div>

        <button className="bouton bouton-principal bouton-bloc bouton-grand" disabled={envoi}>
          {envoi ? 'Création en cours…' : 'Créer mon compte'}
        </button>

        <p className="auth-note">
          <ShieldCheck size={15} strokeWidth={2} />
          Votre entreprise est créée avec votre compte, en une seule étape
        </p>
      </form>
    </PageAuth>
  );
}
