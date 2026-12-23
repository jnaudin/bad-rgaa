# bad-rgaa : le refuge des dragons

Un site fictif, celui d'un refuge pour dragons à la retraite, publié en deux
versions : **avant**, truffée de défauts d'accessibilité, et **après**, qui
les corrige tous. Avec, pour chaque page, le corrigé complet de son audit au
**RGAA 5 (bêta)** : quels critères échouent, pourquoi, et comment corriger.

En ligne : <https://bad.rgaa.dev>.

## À quoi ça sert

- **Se former** : auditer la version avant, puis comparer avec le corrigé.
- **Former** : chaque défaut a sa page annotée, son impact et sa correction.
- **Tester un outil** : `corrige.json` liste, page par page, les
  non-conformités attendues. Un moteur, une extension ou un agent d'audit
  peut mesurer ce qu'il trouve et ce qu'il rate.

## Ce qu'il y a dedans

| Chemin | Contenu |
|---|---|
| `static/apres/` | le site corrigé, la source de vérité |
| `static/avant/` | le site cassé, **généré** depuis `apres/` et les défauts : ne pas l'éditer |
| `src/lib/defects/defects.ts` | les défauts : test RGAA échoué, impact, correction, et les remplacements qui cassent la page |
| `src/lib/report/findings.ts` | les verdicts des critères sans défaut (conforme ou non applicable), avec leur raison |
| `src/lib/referential/rgaa-5/` | le référentiel officiel RGAA 5, copié de DISIC/RGAA5 |
| `src/routes/` | la présentation : corrigé, pages annotées, rapports par page et pour le site |
| `scripts/audit.mjs` | le banc : chaque page au clavier, avec axe-core et en usage réel |

## Lancer

Node 22.18 ou plus, pnpm 9.

```sh
pnpm install
pnpm exec playwright install chromium
pnpm dev            # http://localhost:5173
pnpm verify         # tests, types, build, puis le banc (environ 4 minutes)
```

## Contribuer

Un nouveau défaut, une page, une correction de verdict : voir
[CONTRIBUTING.md](CONTRIBUTING.md).

## Licences

- Code : MIT (`LICENSE`).
- Contenu (textes, images, médias, corrigé) : CC BY-SA 4.0 (`LICENSE-CONTENU.md`).
- Référentiel RGAA 5 : Licence Ouverte etalab-2.0, polices : SIL OFL 1.1.
