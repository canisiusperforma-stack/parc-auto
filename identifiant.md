# Identifiants existants

Comptes créés par le seed (`backend/utils/seed.js`) dans la base MongoDB configurée (`MONGODB_URI`).

| Rôle | Prénom | Nom | Email | Mot de passe | Actif |
| --- | --- | --- | --- | --- | --- |
| Administrateur (`admin`) | Admin | Système | `admin@parc.mg` | `Parc2026!` | Oui |
| Gestionnaire (`manager`) | Hery | Randria | `gestionnaire@parc.mg` | `Parc2026!` | Oui |
| Utilisateur (`user`) | Jean | Rakoto | `jean.rakoto@parc.mg` | `Parc2026!` | Oui |
| Utilisateur (`user`) | Lala | Rasoa | `lala.rasoa@parc.mg` | `Parc2026!` | Oui |
| Conducteur (`driver`) | Faly | Andria | `faly.andria@parc.mg` | `Parc2026!` | Oui |
| Administrateur (`admin`) | Tsou | Admin | `tsou@parc.mg` | `1234` | Oui |

## Notes
- Les mots de passe sont hashés en base (bcrypt) ; les valeurs ci-dessus sont celles définies par le seed.
- **À usage local/démo uniquement** : changez ces mots de passe avant tout usage réel, en particulier `admin@parc.mg` et `tsou@parc.mg`.
- Pour (ré)initialiser les données de démonstration : `cd backend && npm run seed` (le seed est idempotent et ne recrée pas les éléments déjà présents).
- L’API doit être configurée avec un `MONGODB_URI` valide et MongoDB doit être démarré.
