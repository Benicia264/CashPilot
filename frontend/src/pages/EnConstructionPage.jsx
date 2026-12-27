import { Sparkles } from 'lucide-react';

export default function EnConstructionPage() {
  return (
    <div className="etat-vide">
      <span className="etat-vide-icone"><Sparkles size={22} strokeWidth={1.8} /></span>
      <h1>Cet espace arrive bientôt</h1>
      <p className="muted">
        Nous préparons cette page pour qu'elle s'intègre parfaitement à votre pilotage.
        En attendant, vos factures, relances et prévisions sont disponibles dans le menu.
      </p>
    </div>
  );
}
