# Decathlon – Description produit caméléon

Nuit de l'Info 2026 – défi Decathlon. Une fiche produit unique qui **s'adapte** :

- **au produit** : vue simple (chaussettes : lots, résistance) ou technique (vélo gravel : specs, géométrie, atelier, terrains) ;
- **au niveau sportif** : le discours change pour Débutant, Régulier ou Expert ;
- **à l'accessibilité** : lecture épurée (moins de blocs), texte agrandi (100/115/130 %), lecture audio en français, navigation clavier.

Les données sont dans `src/data/products.json` (ajouter un produit = ajouter un objet, avec `profile: "simple"` ou `"technical"`). Les JSON bruts du défi sont dans `donner-json/`.

## Lancer le projet

```bash
npm install
npm run dev      # développement
npm run build    # build de production
npm run lint     # Oxlint (React + accessibilité)
```

## Idées pour aller plus loin

- Brancher les JSON bruts Decathlon dans `products.json` via un script de conversion.
- Générer les descriptions par niveau avec une IA **via un petit backend** (ne jamais exposer une clé API dans le front).
- Persister le panier et les préférences d'accessibilité (`localStorage`).
