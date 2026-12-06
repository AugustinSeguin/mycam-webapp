# Interface — principes de design

Public : des proches, pas forcément à l'aise avec l'informatique, qui veulent savoir d'un coup d'œil
si tout va bien à la maison, puis regarder le direct.

## Palette (`src/styles/global.css`)

| Jeton             | Valeur    | Rôle                                                    |
| ----------------- | --------- | ------------------------------------------------------- |
| `--cocoa`         | `#24130F` | « salle de visionnage » : vidéo, navigation, alertes    |
| `--brown`         | `#47241D` | texte                                                   |
| `--brick`         | `#82453C` | actions principales (couleur de la charte MyCam)        |
| `--peach`         | `#FCE6DC` | fond de page                                            |
| `--milk`          | `#FFF8F5` | panneaux                                                |
| `--signal-online` | `#2F9E61` | en ligne (toujours accompagné d'un texte)               |
| `--signal-live`   | `#D8342C` | direct, enregistrement, alerte (toujours avec un texte) |

Le vert et le rouge sont des **signaux**, jamais de la décoration.

## Typographies

- **Atkinson Hyperlegible** (400/700) pour toute l'interface : dessinée pour la lisibilité basse vision.
  Base 17 px, échelle ≈ 1,25.
- **IBM Plex Mono** (500) **uniquement** pour l'incrustation du direct (nom + date/heure), en référence
  aux écrans de vidéosurveillance, et pour le code d'appairage.

Polices auto-hébergées (`@fontsource`) : disponibles hors ligne dans la PWA, aucun appel à un service tiers.

## Mise en page

```
Grand écran (≥ 960 px)                         Téléphone
┌──────────┬──────────────────────────────┐    ┌─────────────────┐
│ MyCam    │ Bonjour Alice   [+ Ajouter]  │    │ Bonjour Alice   │
│ Caméras  │ ┌─────┐ ┌─────┐ ┌─────┐      │    │ ┌─────────────┐ │
│ Compte   │ │écran│ │écran│ │écran│      │    │ │   écran     │ │
│          │ └─────┘ └─────┘ └─────┘      │    │ └─────────────┘ │
│ Alice    │                              │    ├────────┬────────┤
│ Déconn.  │                              │    │Caméras │ Compte │
└──────────┴──────────────────────────────┘    └────────┴────────┘
```

Page d'une caméra (≥ 1100 px) : le direct occupe la largeur ; à droite, l'historique des alertes (qui défile
dans son panneau) et les réglages. Sur téléphone, tout s'empile dans cet ordre.

## Principes

1. **Un seul élément appuyé** : le moniteur du direct (fond cacao, incrustation horodatée). Le reste est calme.
2. **L'état d'abord** : chaque caméra dit si elle est regardable (« Voir le direct ») ou depuis quand elle est
   hors ligne. Les caméras en ligne sont listées en premier.
3. **Les actions risquées sont à l'écart** : « Retirer de mon compte » est dans les réglages de la caméra,
   avec confirmation, et non sur la vignette.
4. **Des mots simples** : les boutons disent ce qu'ils font (« Enregistrer une vidéo », « Arrêter et
   télécharger ») ; les erreurs disent quoi faire.
5. **Accessibilité** : focus visible partout, lien d'évitement, interrupteurs `role="switch"`, icônes SVG
   décoratives (plus d'emojis), mouvements désactivés si `prefers-reduced-motion`, cibles ≥ 44 px.
6. **Arrondis hiérarchisés** : écrans vidéo 14 px, panneaux 10 px, contrôles 8 px.
