# Moteur 3CL-DPE 2021 — Résumé du logiciel

## Qu'est-ce que c'est ?

Ce logiciel est un **moteur de calcul DPE** (Diagnostic de Performance Énergétique) qui implémente la méthode réglementaire française **3CL-DPE 2021**, incluant les correctifs de l'**Arrêté du 8 octobre 2021**.

Il prend en entrée les caractéristiques d'un logement (enveloppe, systèmes, localisation) et produit en sortie :
- La **consommation énergétique** (finale et primaire)
- Les **émissions de gaz à effet de serre**
- L'**étiquette DPE** (A à G) selon la logique double seuil
- Une **estimation des coûts** annuels

## Comment ça fonctionne ?

Le calcul suit un pipeline en 5 étapes, exécuté par une seule fonction pure `calculateDPE()` :

```
Entrées ──► GV ──► Besoins ──► Consommations ──► Conversion ──► DPEResult
             │        │              │                │
          Phase 2  Phase 3       Phase 4          Phase 5
```

### Étape 1 — Déperditions (GV)
Calcule les pertes thermiques totales du bâtiment (W/K) :
- **Parois opaques** : murs, planchers, toitures → `H = U × b × S`
- **Menuiseries** : baies vitrées avec impact des volets (Ujn jour/nuit)
- **Ponts thermiques** : `H = Ψ × L`
- **Ventilation** : renouvellement d'air (Hvent) + perméabilité (Hperm)

### Étape 2 — Besoins énergétiques (Bch, Becs, Bfr)
Boucle mensuelle (janvier à décembre) calculant :
- **Chauffage (Bch)** : déperditions − apports gratuits (solaires + internes) × facteur d'utilisation η
- **ECS (Becs)** : formule forfaitaire basée sur N_adeq (nombre d'occupants conventionnel)
- **Froid (Bfr)** : besoin de refroidissement au-delà de 28°C

### Étape 3 — Consommations finales (Cef)
Transforme les besoins en consommation réelle :
- **Chauffage** : `Cef = Bch / (Rg × Re × Rd × Rr)` avec interpolation du rendement chaudière par taux de charge et SCOP pour les PAC
- **ECS** : `Cef = Becs / rendement`
- **Auxiliaires** : consommation des ventilateurs
- **Photovoltaïque** : production PV déduite, plafonnée à l'autoconsommation électrique

### Étape 4 — Conversion et classement
- **Énergie primaire** : coefficient 2.3 pour l'électricité, 1.0 pour les autres
- **Émissions GES** : facteurs d'émission par type d'énergie
- **Étiquette** : logique **double seuil** (le pire entre énergie et climat)
- **Coûts** : formules affines par tranche (part fixe + prix variable), fourchette min/max

## Règles réglementaires Oct 2021 appliquées

| Règle | Implémentation |
|-------|---------------|
| Décembre = 24 jours | Absence conventionnelle d'une semaine |
| CEP électricité = 2.3 | Et non 2.58 |
| Petites baies < 0.7 m² | Exclues du calcul fin des masques solaires |
| Tarifs par tranche | Formules affines, pas de prix unitaire simple |

## Architecture du code

```
src/
├── types/                    # Interfaces et énumérations
│   ├── enums.ts              # ZoneClimatique, TypeMur, Orientation, EtiquetteDPE...
│   ├── envelope.ts           # Mur, Plancher, Toiture, Baie, PontThermique, BuildingEnvelope
│   ├── systems.ts            # SystemeChauffage, SystemeECS, SystemeVentilation, SystemePV
│   ├── climate.ts            # ClimateContext, DonneesMensuelles
│   └── output.ts             # DPEResult, DetailMensuel
│
├── core/
│   ├── physics/              # Formules atomiques (fonctions pures)
│   │   ├── parois.ts         # Déperditions murs, planchers, toitures
│   │   ├── menuiseries.ts    # Ujn, déperditions baies vitrées
│   │   ├── ponts_thermiques.ts
│   │   ├── ventilation.ts    # Hvent, Hperm, débits par défaut
│   │   ├── apports_solaires.ts  # Surface Sud Équivalente (Sse), Q_sol, Q_int
│   │   ├── inertie.ts        # Facteur d'utilisation η
│   │   ├── ecs.ts            # N_adeq, besoins ECS
│   │   ├── rendements.ts     # Rg chaudière (interpolation), SCOP PAC
│   │   ├── consommations.ts  # Cef, auxiliaires ventilation
│   │   ├── photovoltaique.ts # Production PV, autoconsommation
│   │   ├── conversion.ts     # CEP, facteurs GES
│   │   ├── classement.ts     # Étiquettes A-G, double seuil
│   │   └── couts.ts          # Tarifs par tranche, estimation min/max
│   │
│   └── engine/               # Orchestrateurs
│       ├── deperditions.ts   # calculateGV()
│       ├── besoins.ts        # calculateBesoins()
│       ├── consommations.ts  # calculateConsommations()
│       └── dpe.ts            # calculateDPE() — point d'entrée principal
│
tests/
├── fixtures/climate.ts       # Données climatiques H1b (Paris)
├── maison1970.test.ts        # Cas test : maison non isolée fioul → F/G
├── appartement2010.test.ts   # Cas test : appart tout électrique → C/D
├── coherence.test.ts         # Tests croisés et règles métier
└── run_donnees_test.ts       # Test avec données réelles (donnees_test_3cl.json)
```

## Utilisation

```bash
# Installer les dépendances
npm install

# Vérifier la compilation
npx tsc --noEmit

# Lancer les tests (28 tests)
npm test

# Tester avec des données réelles
npx tsx tests/run_donnees_test.ts
```

## Principes de conception

- **Fonctions pures** : pas d'état global, pas d'effets de bord
- **Pas d'arrondi intermédiaire** : arrondi uniquement à l'affichage final
- **Nommage 3CL** : termes officiels de la méthode (U_mur, S_hab, Sw, Ψ, N_adeq...)
- **TypeScript strict** : typage fort pour la fiabilité des formules

## Stack

- TypeScript (ES2022, NodeNext, strict mode)
- Vitest (tests unitaires)
