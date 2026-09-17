# Les Duellistes de Nekhen

Jeu d'exploration et de duels de cartes dans une cité égyptienne engloutie. Traverse Nekhen, parle aux gardiens et bats-les pour ouvrir la Porte des Millénaires.

**Jouer :** https://lonerfy.github.io/nekhen-duels/

## Stack

TypeScript (strict) + Vite, sans framework. Déployé automatiquement sur GitHub Pages via GitHub Actions.

```
src/
  types.ts     types partagés (cartes, joueurs, PNJ)
  data.ts      cartes, decks, PNJ, carte du monde
  duel.ts      moteur de duel (règles pures, sans DOM)
  ai.ts        IA adverse, 3 niveaux
  duelUI.ts    rendu et interactions du duel
  world.ts     déplacement et rendu canvas de la cité
  dialogue.ts  boîte de dialogue
  save.ts      sauvegarde localStorage
  audio.ts     sons générés en WebAudio
  main.ts      point d'entrée, écrans, entrées clavier/tactile
```

## Développement

```bash
npm install
npm run dev      # serveur local
npm run build    # vérification des types + build dans dist/
```

## Déploiement

1. Pousse le dépôt sur GitHub (branche `main`).
2. Settings → Pages → Source : **GitHub Actions**.
3. Chaque push sur `main` redéploie le jeu.

## Contrôles

- Monde : flèches / ZQSD / WASD, E ou Espace pour parler, Échap pour le menu.
- Duel : clique une carte puis une action ; F pour finir le tour, Échap pour annuler.
- Mobile : pad tactile (maintenir pour marcher).

## Règles

- 4000 PV (5000 pour le gardien de la Porte). Une invocation par tour, trois zones de monstres.
- Niveau 5–6 : 1 sacrifice. Niveau 7+ : 2 sacrifices, choisis par le joueur.
- Pas d'attaque au premier tour ; un monstre invoqué ne peut pas attaquer le tour même.
- Position changeable une fois par tour si le monstre n'a pas attaqué.
- Deck vide : chaque pioche manquée coûte 500 PV.
- Chaque gardien vaincu offre une carte qui rejoint ton deck.

## Licence

MIT — AMOUSSOU-GUENOU Donald
