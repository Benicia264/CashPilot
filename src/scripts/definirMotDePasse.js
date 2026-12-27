import 'dotenv/config';
import bcrypt from 'bcryptjs';
import sequelize from '../config/db.js';

// Usage : node src/scripts/definirMotDePasse.js <email> <mot_de_passe>
const email = String(process.argv[2] || '').trim().toLowerCase();
const motDePasse = process.argv[3];

if (!email || !motDePasse) {
  console.error('Usage : node src/scripts/definirMotDePasse.js <email> <mot_de_passe>');
  process.exit(1);
}
if (motDePasse.length < 8 || motDePasse.length > 72) {
  console.error('Le mot de passe doit contenir entre 8 et 72 caractères');
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(motDePasse, 12);
  const [lignes] = await sequelize.query(
    'UPDATE users SET mot_de_passe_hash = :hash WHERE lower(email) = :email RETURNING id, email, role, actif',
    { replacements: { hash, email } }
  );

  if (!lignes.length) {
    console.error(`Aucun compte trouvé pour ${email}`);
    process.exitCode = 1;
  } else {
    const u = lignes[0];
    console.log(`Mot de passe mis à jour pour ${u.email} (id ${u.id}, rôle ${u.role}, actif ${u.actif})`);
    if (!u.actif) console.log('Attention : ce compte est désactivé (actif = false), la connexion sera refusée.');
  }
} catch (e) {
  console.error('Échec :', e.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
