# Choix de scrutin

Site statique en français pour explorer les effets de plusieurs modes de scrutin et comparer leurs résultats sur une population simulée de 1 000 électeurs.

- `index.html` : panorama théorique des élections individuelles.
- `assemblees.html` : panorama des élections d’assemblées (repère illustratif de 500 sièges).
- `sandbox.html` : simulateur interactif.

## Consulter le site

Ouvrez directement `index.html` dans un navigateur. Les onglets **Assemblées** et **Sandbox** mènent respectivement à `assemblees.html` et `sandbox.html`.

## Vérifier les règles de dépouillement

Avec Node.js 18 ou ultérieur :

```sh
node --test election.test.mjs
```
