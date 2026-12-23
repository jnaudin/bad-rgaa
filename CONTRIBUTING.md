# Contribuer

Merci ! Toute contribution est la bienvenue : un défaut de plus, une page,
un verdict contesté, une faute de frappe.

## La règle d'or

**`static/apres/` est la source de vérité.** `static/avant/` se génère : on
part de la page corrigée et on y applique les remplacements des défauts.

```sh
pnpm build:before   # régénère static/avant/
```

## Ajouter un défaut

1. **Choisir le test officiel** qu'il fait échouer, par exemple `11.1.2`
   (voir `src/lib/referential/rgaa-5/criteres.json`). Un défaut, un test
   principal ; les autres tests touchés vont dans `alsoFails`.
2. **Écrire le défaut** dans `src/lib/defects/defects.ts` :

   ```ts
   {
   	id: 'champs-sans-etiquette',          // unique, en kebab-case
   	page: 'adopter',                       // la page du défaut, ou 'gabarit' pour toutes
   	test: '11.1.2',
   	alsoFails: ['11.1.1'],
   	blocking: "…",                         // seulement si le défaut empêche de finir une tâche
   	title: 'Des champs sans étiquette',
   	impact: 'Ce que vit la personne.',
   	fix: 'Ce qu’il faut faire.',
   	marker: '<p class="champ">',           // texte de la page où placer le numéro de l'annotation
   	changes: [{ files: ['adopter.html'], after: '<label …', before: '<input … placeholder' }],
   }
   ```

   `after` est le code de `apres/`, mot pour mot ; `before` est ce qui le
   remplace dans `avant/`. Chaque `after` doit exister dans les fichiers cités.
3. **Régénérer et vérifier** : `pnpm build:before`, puis `pnpm verify`.
   Les tests échouent si `avant/` n'a pas été régénéré, si un extrait corrigé
   n'existe plus, si un marqueur manque ou si un test cité n'existe pas dans
   le référentiel.

## Contester un verdict

Les verdicts des critères sans défaut sont dans `src/lib/report/findings.ts`,
chacun avec sa raison. Ouvrez une issue avec le critère, la page, et le test
officiel qui, selon vous, s'applique autrement. Certains verdicts sont marqués
« À confirmer » : ils attendent une vérification au lecteur d'écran, et un
retour sur ceux-là est précieux.

## Avant la pull request

- `pnpm verify` passe.
- `static/avant/` est régénéré, jamais édité à la main.
- La version après reste accessible : c'est ce que le banc vérifie, au
  clavier, à 320 px, avec axe-core, en thème clair et en thème sombre.
- Commentaires de code en anglais, une ligne, seulement pour un pourquoi qui
  ne se lit pas dans le code.
