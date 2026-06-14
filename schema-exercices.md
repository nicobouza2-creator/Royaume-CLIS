---
tags: [generateur, schema, donnees]
date: 2026-06-07
path: Resources/Outils/Générateurs/schema-exercices.md
---

# Schéma des données — Générateurs d'exercices CLIS

Inventaire des structures de données des 5 générateurs analysés, schéma unifié proposé, et recommandations de migration.

---

## 1. Inventaire des structures existantes

### `generateur-calcul-mental.html`
**Approche : données calculées à la volée (aucun tableau hardcodé)**

Les exercices sont générés dynamiquement par `genOp(op, niveau)` qui retourne un objet éphémère :
```js
{ a: Number, b: Number, res: Number, sym: String, op: String }
```
- `niveau` : entier 1–4 (labels : `jusqu'à 10`, `jusqu'à 20`, `dizaines`, `jusqu'à 100`)
- `op` : `'add' | 'sub' | 'mul' | 'div' | 'mix'`
- Types d'exercice : `simple | manquant | vraifaux | serie`
- Pas de banque persistante — régénération à chaque appel

---

### `generateur-operations.html`
**Approche : modules de génération + préréglages niveaux**

Structure objet par type d'opération dans `MODULES` :
```js
MODULES = {
  addition:       { symbol: '+', generate(min, max, allowCarry) → { a, b, result } },
  subtraction:    { symbol: '−', generate(min, max, allowBorrow, noNeg) → { a, b, result } },
  multiplication: { symbol: '×', generate(min, max) → { a, b, result } }
}
```
Préréglages niveau dans `PRESETS` :
```js
{ min: Number, max: Number, add: Boolean, sub: Boolean, mul: Boolean, carry: Boolean }
```
- 6 opérations posées par fiche, rendu HTML colonne par colonne
- Différenciation par niveau : `cp | cp-fin | ce1 | ce1-fin`

---

### `generateur-mesures.html`
**Approche : objets figures géométriques + génération SVG**

Banque de figures dans `FIGURES` (tableau d'objets) :
```js
{
  name:  String,           // ex: 'carré 2×2'
  segs:  [[x1,y1,x2,y2]], // coordonnées grille (tableau de segments)
  diff:  'cp' | 'ce1' | 'ce2',
  w:     Number,           // largeur en unités grille
  h:     Number            // hauteur en unités grille
}
```
Types d'activité : `mesurer | tracer | reproduire`
Longueurs générées dynamiquement par `genLongueur(niveau)` → Number (cm)

---

### `generateur-phonologie.html`
**Approche : base de données riche keyed par phonème/syllabe**

Structure principale dans `DB` (objet clé → entrée) :

**Entrée phonème :**
```js
{
  label:       String,           // ex: 'son [ou]'
  graphemes:   [String],         // ex: ['ou'] ou ['on','om']
  exemple:     String,
  type:        'phoneme',
  mots:        [{ m: String, p: 'debut'|'milieu'|'fin' }],
  distracteurs:[String],
  rimes:       [{ s: String, r: String }],
  completes:   [{ av: String, ap: String }]  // avant/après le graphème
}
```

**Entrée syllabe (différente !) :**
```js
{
  label:       String,
  graphemes:   [String],
  exemple:     String,
  type:        'syllabe',
  mots:        [String],         // liste plate — pas d'objet position
  distracteurs:[String],
  debut_mots:  [String]
}
```

Profils élèves dans `ELEVES` :
```js
{ sons_bruts: [String], niveau: String, fluence: String, note: String }
```

---

### `generateur-ordre-alpha.html`
**Approche : banques thématiques de mots**

Structure `BANQUES` (objet thème → tableau de mots) :
```js
BANQUES = {
  animaux: [String],   // ~70 mots
  fruits:  [String],   // ~50 mots
  ecole:   [String],   // ~55 mots
  nature:  [String],   // ~50 mots (contexte NC inclus)
  corps:   [String],   // ~45 mots
  maison:  [String]    // ~50 mots
}
```
Niveaux de tri : 1ère lettre / 2ème lettre / 3ème lettre
Types d'exercice : `ranger | trous | melange`

---

### `i-have-who-has-numbers.html`
**Approche : génération à la volée depuis une plage numérique**

Cartes générées dynamiquement depuis `from`/`to` :
```js
current = [{ jai: Number, quia: Number }]
```
Représentations multiples par carte (toggleables) :
- mot écrit (FR/EN)
- chiffre arabe
- représentation MC du Seigneur (unités/dizaines)
- base 10 (barres/points SVG)
- doigts

Pas de banque persistante — régénération depuis la plage numérique saisie.

---

## 2. Tableau comparatif

| Générateur | Type données | Hardcodé ? | Champ niveau | Nb niveaux | Champ résultat |
|---|---|---|---|---|---|
| calcul-mental | Calculé vol. | Non | `niveau` int 1–4 | 4 | `res` |
| operations | Calculé + PRESETS | Partiel | preset string | 4 | `result` |
| mesures | FIGURES tableau | Oui | `diff` string | 3 | — |
| phonologie | DB objet riche | Oui | `type` (phoneme/syllabe) | 2 | — |
| ordre-alpha | BANQUES thèmes | Oui | `niveau` int 1–3 | 3 | — |
| i-have-who-has | Calculé vol. | Non | plage `from`/`to` | continu | — |

**Incohérences identifiées :**
- Nommage niveau : `niveau` (int) vs `diff` (string) vs preset string vs plage numérique
- Champ résultat : `res` (calcul-mental) vs `result` (operations)
- Mots dans phonologie : objets `{m, p}` pour phonèmes vs strings plates pour syllabes — même clé `mots`, comportement différent
- Aucun champ `id` unique ni champ `domaine` commun (`maths` / `francais`)

---

## 3. Schéma JSON unifié proposé

Standard minimal pour tout nouveau générateur. Champs obligatoires marqués `*`.

### 3a. Entrée de banque (données statiques)

```json
{
  "id":      "string-kebab-unique *",
  "domaine": "maths | francais | mesures | phonologie | motricite *",
  "type":    "phoneme | syllabe | figure | mot | calcul *",
  "label":   "Libellé affiché enseignant *",
  "niveaux": ["cp", "ce1", "ce2"],
  "exemple": "mot ou valeur représentatif",
  "donnees": {},
  "meta":    { "source": "manuel ou auteur", "date": "YYYY-MM-DD" }
}
```

### 3b. Objet exercice généré (runtime)

```json
{
  "id_exercice": "uuid ou index *",
  "id_banque":   "ref vers entrée source (optionnel si calculé)",
  "niveau":      "cp | ce1 | ce2 | cm1 *",
  "type_exo":    "simple | manquant | vraifaux | serie | tracer | mesurer | ranger *",
  "consigne":    "Phrase courte ≤10 mots, positive *",
  "enonce":      {},
  "reponse":     {},
  "distracteurs":[]
}
```

### 3c. Niveaux normalisés

| Valeur | Description | Remplace dans existants |
|---|---|---|
| `"gs"` | Grande Section | — |
| `"cp"` | CP | `diff:'cp'`, `niveau:1` |
| `"ce1"` | CE1 | `diff:'ce1'`, `niveau:2` |
| `"ce2"` | CE2 | `diff:'ce2'`, `niveau:3` |
| `"cm1"` | CM1 | `niveau:4` |

### 3d. Champ `enonce` selon le type

```js
// Calcul opération
{ a: 12, b: 7, operateur: '+', result: 19 }

// Phonologie
{ mot: 'loup', position: 'fin', graphemes: ['ou'] }

// Ordre alphabétique
{ mots: ['banane','armoire','citron'], critere: '1ere_lettre' }

// Mesure
{ type: 'mesurer', valeur_cm: 6.5 }

// J'ai/Qui a
{ jai: 8, quia: 13, representations: ['mot','chiffre','base10'] }
```

---

## 4. Recommandations de migration

**Priorité haute (incohérences qui bloqueraient un schéma commun)**

1. `res` → renommer `result` dans `generateur-calcul-mental.html` pour aligner sur `generateur-operations.html`
2. `diff` → renommer `niveau` dans le tableau `FIGURES` de `generateur-mesures.html`
3. Phonologie syllabes : uniformiser `mots:[String]` → `mots:[{m:String, p:'debut'}]` pour que le champ `mots` se comporte identiquement dans tous les types

**Priorité moyenne (pour les nouveaux générateurs uniquement)**

4. Ajouter un champ `domaine` à toute nouvelle banque statique
5. Utiliser les valeurs normalisées `cp | ce1 | ce2 | cm1` plutôt que des entiers ou strings libres
6. Préfixer les `id` des banques : `math-`, `fr-`, `mes-` pour filtrage facile côté portail

**Ne pas migrer (coût > gain)**

- Les générateurs purement calculés (calcul-mental, i-have-who-has, operations) n'ont pas besoin d'une banque JSON — leur logique paramétrique est plus flexible et plus légère.
- La richesse du `DB` de phonologie (rimes, completes, distracteurs) est un actif à conserver tel quel. Ne migrer que le champ `mots` des syllabes si un futur générateur doit interroger les deux types de manière uniforme.

---

*Généré par Agent Données — 2026-06-07. Analyse : generateur-calcul-mental.html, generateur-mesures.html, generateur-phonologie.html, generateur-ordre-alpha.html, i-have-who-has-numbers.html.*
