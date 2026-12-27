import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, Building2, ChevronRight, Ellipsis, FileText, LayoutDashboard,
  LogOut, MessageSquare, Receipt, Settings, Users, Wallet, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Marque from './Marque.jsx';
import '../styles/cp-layout.css';

const GROUPES = [
  {
    titre: 'Pilotage',
    liens: [
      { vers: '/app', libelle: 'Tableau de bord', court: 'Accueil', icone: LayoutDashboard, exact: true },
      { vers: '/app/tresorerie', libelle: 'Trésorerie', court: 'Trésorerie', icone: Wallet },
      { vers: '/app/depenses', libelle: 'Dépenses', court: 'Dépenses', icone: Receipt },
    ],
  },
  {
    titre: 'Opérations',
    liens: [
      { vers: '/app/factures', libelle: 'Factures', court: 'Factures', icone: FileText },
      { vers: '/app/clients', libelle: 'Clients', court: 'Clients', icone: Users },
      { vers: '/app/relances', libelle: 'Relances', court: 'Relances', icone: Bell },
      { vers: '/app/assistant', libelle: 'Assistant', court: 'Assistant', icone: MessageSquare },
    ],
  },
];

const TOUS = GROUPES.flatMap((g) => g.liens);
const PRINCIPAUX = [
  TOUS.find((l) => l.vers === '/app'),
  TOUS.find((l) => l.vers === '/app/factures'),
  TOUS.find((l) => l.vers === '/app/clients'),
  TOUS.find((l) => l.vers === '/app/tresorerie'),
];
const SECONDAIRES = [TOUS.find((l) => l.vers === '/app/depenses'), ...TOUS.slice(5), {
  vers: '/app/parametres', libelle: 'Paramètres', court: 'Paramètres', icone: Settings,
}];
const ROLES = { proprietaire: 'Propriétaire', gestionnaire: 'Gestionnaire', lecteur: 'Lecteur' };
const actif = ({ isActive }) => (isActive ? 'actif' : '');

export default function Layout() {
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();
  const lieu = useLocation();
  const [plusOuvert, setPlusOuvert] = useState(false);

  useEffect(() => {
    setPlusOuvert(false);
  }, [lieu.pathname]);

  const quitter = () => {
    deconnecter();
    navigate('/');
  };

  const initiales = utilisateur.nom
    .split(' ')
    .filter(Boolean)
    .map((mot) => mot[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const courant = [...TOUS, ...SECONDAIRES].find((l) => lieu.pathname === l.vers);
  const plusActif = SECONDAIRES.some((l) => lieu.pathname.startsWith(l.vers));

  return (
    <div className="cp-app">
      <aside className="cp-menu">
        <Link to="/app" className="cp-logo">
          <Marque taille={38} bleu />
          <span className="cp-logo-texte">
            <strong>CashPilot</strong>
            <small>Gestion de trésorerie</small>
          </span>
        </Link>

        <div className="cp-nav-groupes">
          {GROUPES.map((groupe) => (
            <div className="cp-groupe" key={groupe.titre}>
              <span className="cp-groupe-titre">{groupe.titre}</span>
              <nav aria-label={groupe.titre}>
                {groupe.liens.map(({ vers, libelle, icone: Icone, exact }) => (
                  <NavLink key={vers} to={vers} end={exact} className={actif}>
                    <Icone size={18} strokeWidth={1.9} />
                    <span>{libelle}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>

        <div className="cp-menu-bas">
          <NavLink to="/app/parametres" className={({ isActive }) => `cp-lien-parametres${isActive ? ' actif' : ''}`}>
            <Settings size={18} strokeWidth={1.9} />
            <span>Paramètres</span>
          </NavLink>

          <div className="cp-carte-user">
            <span className="cp-avatar cp-avatar-lg">{initiales}</span>
            <span className="cp-qui">
              <b>{utilisateur.nom}</b>
              <small>{ROLES[utilisateur.role]}</small>
            </span>
            <button type="button" className="cp-deco" onClick={quitter} aria-label="Se déconnecter" title="Se déconnecter">
              <LogOut size={17} strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </aside>

      <div className="cp-corps">
        <header className="cp-haut">
          <div className="cp-haut-gauche">
            <Link to="/app" className="cp-haut-logo" aria-label="CashPilot">
              <Marque taille={30} bleu />
              <span>CashPilot</span>
            </Link>
            <div className="cp-fil" aria-label="Fil d'Ariane">
              <span>Espace</span>
              <ChevronRight size={14} />
              <strong>{courant?.libelle || 'Page'}</strong>
            </div>
          </div>

          <div className="cp-haut-droite">
            <span className="cp-entreprise" title={utilisateur.entreprise.nom}>
              <Building2 size={15} strokeWidth={1.9} />
              <span>{utilisateur.entreprise.nom}</span>
            </span>
            <Link to="/app/relances" className="cp-cloche" aria-label="Relances" title="Relances">
              <Bell size={18} strokeWidth={1.9} />
              <i aria-hidden="true" />
            </Link>
            <span className="cp-avatar" title={`${utilisateur.nom} · ${ROLES[utilisateur.role]}`}>{initiales}</span>
          </div>
        </header>

        <main className="cp-contenu">
          <div key={lieu.pathname} className="cp-page">
            <Outlet />
          </div>
        </main>
      </div>

      <nav className="cp-bas" aria-label="Navigation mobile">
        {PRINCIPAUX.map(({ vers, court, icone: Icone, exact }) => (
          <NavLink key={vers} to={vers} end={exact} className={actif}>
            <Icone size={20} strokeWidth={1.9} />
            <span>{court}</span>
          </NavLink>
        ))}
        <button
          type="button"
          className={plusActif || plusOuvert ? 'actif' : ''}
          onClick={() => setPlusOuvert(!plusOuvert)}
          aria-expanded={plusOuvert}
        >
          <Ellipsis size={20} strokeWidth={1.9} />
          <span>Plus</span>
        </button>
      </nav>

      {plusOuvert && (
        <>
          <div className="cp-feuille-fond" onClick={() => setPlusOuvert(false)} />
          <div className="cp-feuille" role="dialog" aria-label="Plus de pages">
            <div className="cp-feuille-entete">
              <strong>Plus</strong>
              <button type="button" onClick={() => setPlusOuvert(false)} aria-label="Fermer">
                <X size={18} />
              </button>
            </div>
            <div className="cp-feuille-liens">
              {SECONDAIRES.map(({ vers, libelle, icone: Icone }) => (
                <Link key={vers} to={vers}>
                  <Icone size={19} strokeWidth={1.9} />
                  <span>{libelle}</span>
                  <ChevronRight size={15} />
                </Link>
              ))}
              <button type="button" onClick={quitter} className="cp-feuille-deco">
                <LogOut size={19} strokeWidth={1.9} />
                <span>Se déconnecter</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
