# Choix de scrutin

Site statique en français pour explorer les effets de plusieurs modes de scrutin et comparer leurs résultats sur une population simulée de 1 000 électeurs.

- `index.html` : panorama théorique des élections individuelles.
- `assemblees.html` : panorama des élections d’assemblées (repère illustratif de 500 sièges).
- `bulletin-unique.html` : panorama du bulletin unique, de ses gains matériels et des alternatives.
- `sandbox.html` : simulateur interactif avec scénarios préconfigurés, comparaison avant/après et représentation de 1 000 électeurs.
- `scenarios.js` : données des scénarios préconfigurés et métadonnées de leurs sources.

## Consulter le site

Ouvrez directement `index.html` dans un navigateur. Les onglets **Assemblées**, **Bulletin unique** et **Simulation** mènent respectivement à `assemblees.html`, `bulletin-unique.html` et `sandbox.html`. Un sélecteur de thème disponible sur toutes les pages mémorise le choix sombre ou clair.

## Vérifier les règles de dépouillement

Avec Node.js 18 ou ultérieur :

```sh
node --test election.test.mjs
node --test scenarios.test.mjs
node --test theme.test.mjs
```
