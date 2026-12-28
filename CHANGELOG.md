# Changes / Modifications

## 2026-12-27

- Isolated the replay script, scoped the custom selector and versioned both assets together. Older cached pages keep their inline replay and local cycle imports.
- Isolation du script de simulation, ciblage du sélecteur et mise à jour conjointe des versions des deux fichiers. Les pages conservées en cache gardent leur simulation et l’import local des cycles.

- Show first and revised readings by release date. The 2024 US payroll and Fed replay links to original publications. Phone labels wrap, the interface supports dark mode, and switching languages preserves private inputs.
- Affichage de la première estimation et des révisions à chaque date de publication. La simulation de 2024 sur l’emploi américain et la Fed renvoie aux communiqués d’origine. Les libellés restent lisibles sur mobile, l’interface suit le thème sombre et le changement de langue conserve les saisies privées.
- See the README for checks and recovery from `2ed0ab2e61`. Le README décrit les vérifications et la restauration à partir de `2ed0ab2e61`.

## 2026-12-22

- Added structured application metadata to the main page.
- Ajout de données structurées sur l’application à la page principale.

## Recovery / Restauration

Revert this revision to restore the page from 3089df81eb. Follow the README release checks. Verify both languages and the canonical URL after deployment.

Annulez cette révision pour rétablir la page de 3089df81eb. Suivez les vérifications du README. Vérifiez les deux langues et l’URL canonique après le déploiement.


## 2026-12-27 · French routes and reflow

English /market/ and French /fr/market/ use reciprocal alternates and self-canonicals. The app workflow ships the English entry and shared assets. Upload fr/index.html to /fr/market/ separately with the reviewed sitemap change. Check direct loads, keyboard switching with preserved progress and 200% zoom. Roll back by reverting this change, restoring the earlier sitemap entries and removing only the new French entry after checking for later edits. Verify the prior English app, ?lang=fr and replay controls.

## 2026-12-27 · Bilingual URLs

English pages use the original root paths. French equivalents use /fr/ with self-canonical URLs and reciprocal language links. Keep both versions in sync. The registered release file list is unchanged. Routing and separately hosted translations are maintained at domain level.

## 2026-12-28 · Public feature pages

Linked the task pages from both app entry pages.
