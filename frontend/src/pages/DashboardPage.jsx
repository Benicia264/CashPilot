import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, TrendingDown, TrendingUp, TriangleAlert, UserPlus } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { COULEURS, CourbeTresorerie, FluxHebdo } from '../components/Graphiques.jsx';
import { dateCourte, dateLongue, fcfa, nombreFr, pluriel, pourcent, points } from '../utils/format.js';
import '../styles/dashboard.css';

const STATUTS = {
  payee: { libelle: 'Payées', couleur: COULEURS.vert },
  en_attente: { libelle: 'En attente', couleur: COULEURS.ambre },
  en_retard: { libelle: 'En retard', couleur: COULEURS.brique },
  annulee: { libelle: 'Annulées', couleur: COULEURS.gris },
};

// Petit anneau de progression (façon « My visit » de la maquette)
function Anneau({ valeur, libelle, soustitre, couleur }) {
  const pct = valeur === null || valeur === undefined ? 0 : Math.max(0, Math.min(100, valeur));
  const rayon = 34;
  const circonference = 2 * Math.PI * rayon;
  return (
    <div className="d-anneau">
      <svg viewBox="0 0 84 84" role="img" aria-label={`${libelle} : ${valeur ?? 'N/A'} %`}>
        <circle cx="42" cy="42" r={rayon} className="d-anneau-fond" />
        <circle
          cx="42"
          cy="42"
          r={rayon}
          className="d-anneau-progres"
          stroke={couleur}
          strokeDasharray={circonference}
          strokeDashoffset={circonference - (circonference * pct) / 100}
          transform="rotate(-90 42 42)"
        />
      </svg>
      <div className="d-anneau-centre">
        <strong>{valeur === null || valeur === undefined ? 'N/A' : `${Math.round(pct)} %`}</strong>
      </div>
      <span className="d-anneau-libelle">{libelle}</span>
      {soustitre && <span className="d-anneau-sous muted">{soustitre}</span>}
    </div>
  );
}

const initialesDe = (nom = '') =>
  nom
    .split(' ')
    .filter(Boolean)
    .map((mot) => mot[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

function Indicateur({ libelle, valeur, unite, variation, formatVariation = pourcent, hausseBonne = true, note, danger }) {
  let badge = null;
  if (variation !== null && variation !== undefined) {
    const bonne = hausseBonne ? variation >= 0 : variation <= 0;
    const Icone = variation >= 0 ? TrendingUp : TrendingDown;
    badge = (
      <span className={`variation ${bonne ? 'bonne' : 'mauvaise'}`}>
        <Icone size={13} strokeWidth={2.2} />
        {formatVariation(variation)}
      </span>
    );
  }
  return (
    <div className={`d-indicateur${danger ? ' danger' : ''}`}>
      <span className="d-indicateur-libelle">{libelle}</span>
      <strong>
        {valeur}
        {unite && <small>{unite}</small>}
      </strong>
      <div className="d-indicateur-bas">
        {badge}
        <span className="muted">{note}</span>
      </div>
    </div>
  );
}

function FormulaireSolde({ peutModifier, surEnregistre }) {
  const [montant, setMontant] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  if (!peutModifier) {
    return (
      <p className="muted">
        Aucun solde n'est enregistré. Demandez à un gestionnaire de le renseigner.
      </p>
    );
  }

  const soumettre = async (e) => {
    e.preventDefault();
    setErreur('');
    setEnvoi(true);
    try {
      await api('/tresorerie/solde', { methode: 'POST', corps: { montant: Number(montant) } });
      surEnregistre();
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <form className="d-solde" onSubmit={soumettre}>
      <h3>Renseignez votre solde actuel</h3>
      <p className="muted">
        C'est le point de départ de la prévision. Vous pourrez le mettre à jour à tout moment.
      </p>
      {erreur && <div className="message-erreur">{erreur}</div>}
      <div className="d-solde-champs">
        <div className="champ">
          <label htmlFor="solde">Solde en caisse et en banque (FCFA)</label>
          <input
            id="solde"
            type="number"
            inputMode="decimal"
            required
            value={montant}
            onChange={(e) => setMontant(e.target.value)}
          />
        </div>
        <button className="bouton bouton-principal" disabled={envoi || montant === ''}>
          {envoi ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}

export default function DashboardPage() {
  const { utilisateur, peutModifier } = useAuth();
  const [scenario, setScenario] = useState('prudent');
  const synthese = useApi('/dashboard');
  const projection = useApi(`/tresorerie/projection?scenario=${scenario}`);

  const s = synthese.donnees;
  const p = projection.donnees;
  const prenom = utilisateur.nom.split(' ')[0];

  // Un point par jour sur 90 jours (le solde change aux dates des événements)
  const serie = useMemo(() => {
    if (!p) return [];
    const debut = new Date(`${p.aujourdhui}T00:00:00Z`);
    const parJour = new Map(p.evenements.map((e) => [e.date, e.soldeApres]));
    let courant = p.soldeActuel.montant;
    return Array.from({ length: 91 }, (_, i) => {
      const jour = new Date(debut);
      jour.setUTCDate(jour.getUTCDate() + i);
      const cle = jour.toISOString().slice(0, 10);
      if (parJour.has(cle)) courant = parJour.get(cle);
      return { date: cle, solde: courant };
    });
  }, [p]);

  // Entrées et sorties regroupées par semaine (13 semaines)
  const flux = useMemo(() => {
    if (!p) return [];
    const debut = new Date(`${p.aujourdhui}T00:00:00Z`);
    const semaines = Array.from({ length: 13 }, (_, i) => {
      const d = new Date(debut);
      d.setUTCDate(d.getUTCDate() + i * 7);
      return { libelle: dateCourte(d.toISOString().slice(0, 10)), encaissements: 0, depenses: 0 };
    });
    p.evenements.forEach((e) => {
      const jours = Math.floor((new Date(`${e.date}T00:00:00Z`) - debut) / 86400000);
      const i = Math.min(12, Math.max(0, Math.floor(jours / 7)));
      if (e.montant >= 0) semaines[i].encaissements += e.montant;
      else semaines[i].depenses += -e.montant;
    });
    return semaines;
  }, [p]);

  const statuts = useMemo(
    () =>
      (s?.statuts ?? [])
        .filter((x) => x.nb > 0 && STATUTS[x.statut])
        .map((x) => ({ ...STATUTS[x.statut], statut: x.statut, nb: x.nb })),
    [s]
  );
  const totalFactures = statuts.reduce((somme, x) => somme + x.nb, 0);

  // L'API renvoie total_du / nb_factures / retard_max : on normalise pour l'affichage
  const creances = useMemo(
    () =>
      (s?.creances ?? []).map((c) => ({
        nom: c.nom,
        montant: Number(c.total_du ?? c.montant ?? 0),
        nbFactures: Number(c.nb_factures ?? c.nbFactures ?? 0),
        retardMax: Number(c.retard_max ?? c.retardMax ?? 0),
      })),
    [s]
  );

  const sansSolde = projection.erreur?.statut === 409;

  const nbStatut = (statut) => statuts.find((x) => x.statut === statut)?.nb ?? 0;
  const pctStatut = (statut) => (totalFactures > 0 ? Math.round((nbStatut(statut) / totalFactures) * 100) : 0);

  const resume = !s
    ? 'Vos indicateurs se chargent…'
    : s.enRetard.nbFactures > 0
      ? `Vous avez ${s.enRetard.nbFactures} facture${s.enRetard.nbFactures > 1 ? 's' : ''} en retard pour ${fcfa(s.enRetard.montant)}. Encore ${fcfa(s.aEncaisser.montant)} à encaisser au total — on s'y met ?`
      : s.aEncaisser.montant > 0
        ? `Aucune facture en retard. Reste ${fcfa(s.aEncaisser.montant)} à encaisser — tout est sous contrôle.`
        : 'Aucune facture en attente pour le moment. Ajoutez la première pour lancer le suivi.';

  return (
    <div>
      <section className="d-accueil">
        <div className="d-accueil-texte">
          <p className="d-accueil-surtitre">
            {s ? dateLongue(s.aujourdhui) : utilisateur.entreprise.nom}
          </p>
          <h1>Bonjour, {prenom} !</h1>
          <p className="d-accueil-resume">{resume}</p>
          {peutModifier && (
            <div className="d-actions">
              <Link to="/app/clients" className="bouton bouton-secondaire">
                <UserPlus size={17} strokeWidth={1.8} />
                Ajouter un client
              </Link>
              <Link to="/app/factures" className="bouton bouton-principal">
                <Plus size={17} strokeWidth={2} />
                Nouvelle facture
              </Link>
            </div>
          )}
        </div>
        <div className="d-accueil-solde">
          <span>Solde de départ</span>
          {p && !sansSolde ? (
            <>
              <strong className={p.soldeActuel.montant < 0 ? 'negatif' : ''}>
                {fcfa(p.soldeActuel.montant)}
              </strong>
              <small>au {dateCourte(p.soldeActuel.dateSolde)}</small>
              {p.alertes.length > 0 ? (
                <span className="d-accueil-alerte">
                  <TriangleAlert size={14} strokeWidth={2} />
                  Découvert prévu
                </span>
              ) : (
                <span className="d-accueil-ok">Aucun découvert prévu à 90 jours</span>
              )}
            </>
          ) : (
            <strong className="muted">—</strong>
          )}
        </div>
      </section>

      {synthese.erreur && (
        <div className="message-erreur">
          Impossible de charger les indicateurs : {synthese.erreur.message}
        </div>
      )}

      <div className="d-grille-kpi">
        {s ? (
          <>
            <Indicateur
              libelle="À encaisser"
              valeur={nombreFr(s.aEncaisser.montant)}
              unite="FCFA"
              variation={s.aEncaisser.variation}
              note={pluriel(s.aEncaisser.nbFactures, 'facture')}
            />
            <Indicateur
              libelle="En retard"
              valeur={nombreFr(s.enRetard.montant)}
              unite="FCFA"
              variation={s.enRetard.variation}
              hausseBonne={false}
              danger={s.enRetard.montant > 0}
              note={pluriel(s.enRetard.nbFactures, 'facture')}
            />
            <Indicateur
              libelle="Encaissé ce mois"
              valeur={nombreFr(s.encaisse.montant)}
              unite="FCFA"
              variation={s.encaisse.variation}
              note="par rapport au mois dernier"
            />
            <Indicateur
              libelle="Taux de recouvrement"
              valeur={s.recouvrement.taux === null ? 'N/A' : `${s.recouvrement.taux} %`}
              variation={s.recouvrement.variation}
              formatVariation={points}
              note="des factures échues"
            />
          </>
        ) : (
          [0, 1, 2, 3].map((i) => <div key={i} className="d-indicateur squelette" />)
        )}
      </div>

      <div className="d-grille">
        <section className="d-carte d-tresorerie">
          <header className="d-carte-entete">
            <div>
              <h2>Trésorerie prévue</h2>
              <p className="muted">Solde projeté sur 90 jours</p>
            </div>
            <div className="segment" role="group" aria-label="Scénario">
              {[
                ['prudent', 'Prudent'],
                ['probable', 'Probable'],
              ].map(([valeur, libelle]) => (
                <button
                  key={valeur}
                  type="button"
                  className={scenario === valeur ? 'actif' : ''}
                  onClick={() => setScenario(valeur)}
                >
                  {libelle}
                </button>
              ))}
            </div>
          </header>

          {sansSolde ? (
            <FormulaireSolde peutModifier={peutModifier} surEnregistre={projection.recharger} />
          ) : projection.erreur ? (
            <div className="message-erreur">{projection.erreur.message}</div>
          ) : p ? (
            <>
              <div className="d-zone d-zone-haute">
                <CourbeTresorerie serie={serie} />
              </div>
              <div className="d-horizons">
                {p.horizons.map((h) => (
                  <div className="d-horizon" key={h.jours}>
                    <span>Dans {h.jours} jours</span>
                    <strong className={h.soldePrevu < 0 ? 'negatif' : ''}>{fcfa(h.soldePrevu)}</strong>
                  </div>
                ))}
              </div>
              <p className="d-note muted">
                {scenario === 'prudent'
                  ? 'Scénario prudent : les factures en retard ne sont pas comptées.'
                  : 'Scénario probable : les factures en retard sont supposées payées sous 15 jours.'}
              </p>
            </>
          ) : (
            <div className="d-zone squelette" />
          )}
        </section>

        <aside className="d-aside" aria-label="Synthèse trésorerie">
          <section className="d-carte">
            <header className="d-carte-entete">
              <div>
                <h2>À surveiller</h2>
                <p className="muted">Vos prochains repères</p>
              </div>
            </header>
            {p && !sansSolde ? (
              <>
                {p.alertes.length > 0 ? (
                  <div className="d-alerte">
                    <TriangleAlert size={16} strokeWidth={2} />
                    <span>{p.alertes[0]}</span>
                  </div>
                ) : (
                  <p className="d-aside-ok">Aucun découvert prévu sur 90 jours. Continuez ainsi.</p>
                )}
                <ol className="d-calendrier">
                  {p.horizons.map((h) => (
                    <li key={h.jours} className={h.decouvert ? 'danger' : ''}>
                      <span className="d-calendrier-date">{dateCourte(h.dateFin)}</span>
                      <span className="d-calendrier-texte">
                        <b>Dans {h.jours} jours</b>
                        <small>
                          {fcfa(h.soldePrevu)} prévus
                          {h.datePremierDecouvert
                            ? ` · découvert dès le ${dateCourte(h.datePremierDecouvert)}`
                            : ''}
                        </small>
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="d-vide muted">
                {sansSolde ? 'Renseignez votre solde pour voir les repères.' : 'Chargement…'}
              </p>
            )}
          </section>

          <section className="d-carte">
            <header className="d-carte-entete">
              <div>
                <h2>Santé des factures</h2>
                <p className="muted">
                  {totalFactures > 0
                    ? `${totalFactures} facture${totalFactures > 1 ? 's' : ''} au total`
                    : 'Rythme de recouvrement'}
                </p>
              </div>
            </header>
            <div className="d-anneaux">
              <Anneau
                valeur={s?.recouvrement.taux ?? null}
                libelle="Recouvrées"
                soustitre="des échues"
                couleur={COULEURS.outremer}
              />
              <Anneau
                valeur={pctStatut('payee')}
                libelle="Payées"
                soustitre={s ? pluriel(nbStatut('payee'), 'facture') : null}
                couleur={COULEURS.vert}
              />
              <Anneau
                valeur={pctStatut('en_attente')}
                libelle="En attente"
                soustitre={s ? pluriel(nbStatut('en_attente'), 'facture') : null}
                couleur={COULEURS.ambre}
              />
              <Anneau
                valeur={pctStatut('en_retard')}
                libelle="En retard"
                soustitre={s ? pluriel(nbStatut('en_retard'), 'facture') : null}
                couleur={COULEURS.brique}
              />
            </div>
          </section>

          <section className="d-carte">
            <header className="d-carte-entete">
              <div>
                <h2>Top créances</h2>
                <p className="muted">Ce que chaque client vous doit</p>
              </div>
            </header>
            {creances.length > 0 ? (
              <ul className="d-clients">
                {creances.slice(0, 5).map((c) => (
                  <li key={c.nom}>
                    <span className="d-client-avatar" aria-hidden="true">
                      {initialesDe(c.nom)}
                    </span>
                    <span className="d-client-infos">
                      <b>{c.nom}</b>
                      <small>
                        {pluriel(c.nbFactures, 'facture')}
                        {c.retardMax > 0 ? ` · ${c.retardMax} j de retard` : ''}
                      </small>
                    </span>
                    <strong>{fcfa(c.montant)}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="d-vide muted">
                {s ? 'Aucune créance en cours. Beau travail !' : 'Chargement…'}
              </p>
            )}
            <Link to="/app/relances" className="d-lien-plus">
              Relancer les retardataires
              <ArrowRight size={15} strokeWidth={2} />
            </Link>
          </section>
        </aside>

        <section className="d-carte d-flux">
          <header className="d-carte-entete">
            <div>
              <h2>Entrées et sorties par semaine</h2>
              <p className="muted">Prévisions sur 13 semaines</p>
            </div>
            <div className="d-legende-ligne">
              <span><i style={{ background: COULEURS.outremer }} />Encaissements</span>
              <span><i style={{ background: COULEURS.nuit }} />Dépenses</span>
            </div>
          </header>
          {p ? (
            <div className="d-zone">
              <FluxHebdo donnees={flux} />
            </div>
          ) : (
            <p className="d-vide muted">
              {sansSolde ? 'Renseignez votre solde pour voir les prévisions.' : 'Chargement…'}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}