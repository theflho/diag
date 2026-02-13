Ce fichier servira de "Mémoire du projet" pour l'IA. Il définit les règles métier, l'architecture et les contraintes réglementaires.

Moteur de Calcul 3CL-DPE 2021 (Implémentation Open Source)
1. Vue d'ensemble du Projet
Ce projet vise à développer un moteur de calcul agnostique et robuste implémentant la méthode réglementaire française 3CL-DPE 2021 (Méthode de Calcul de la Consommation Conventionnelle des Logements), incluant la révision critique de l'Arrêté du 8 octobre 2021.

Objectif final : Produire une API ou une librairie (NPM/PyPi) intégrable dans une application web pour générer des DPE valides.

2. Référentiel Réglementaire Strict
L'implémentation doit respecter scrupuleusement les textes suivants :

Arrêté du 31 mars 2021 (Cadre général et méthode).

Arrêté du 8 octobre 2021 (Correctifs essentiels : coûts, ventilation, double-seuils).

Règles Métier Critiques (Octobre 2021)
Occupation : Le scénario conventionnel impose une absence d'une semaine en décembre. Tous les calculs mensuels pour décembre doivent se baser sur 24 jours (et non 31).

Coefficients CEP : Électricité = 2.3 (et non 2.58).

Petites Surfaces : Les baies < 0.7m² (si total < 10% surface vitrée) sont exclues du calcul des protections solaires pour le confort d'été.

Tarifs Énergies : Interdiction d'utiliser un prix unitaire simple. L'implémentation doit utiliser les formules de lissage affines par tranche de consommation (ex: Coût = PartFixe + (PrixVariable * Conso)).

3. Architecture Technique Recommandée
Stack suggérée : TypeScript (pour le typage fort des formules mathématiques) ou Python.

Structure des Dossiers
/src
/core           # Logique pure
/constants    # Tableaux statiques (Climat, Matériaux, Tarifs)
/physics      # Formules atomiques (U-value, Psi, S_sud_eq)
/engine       # Orchestrateur de calcul (Moteur mensuel)
/types          # Définitions TypeScript / Interfaces
/data           # Données JSON (Zones H1/H2/H3, DjU, Ensoleillement)
/tests          # Tests unitaires (Jest/Pytest)

Flux de Données (Data Flow)
Input : Objet HousingGeometry + SystemsConfig + Location.

Processing (The Engine) :

Calcul GV (Déperditions Enveloppe + Ventilation).

Calcul Besoins (Bch, Bfr, Becs) mois par mois.

Calcul Consommations (Cef) via rendements (Rg, Re, Rd, Rr).

Output : Objet DPEResult contenant :

Consommations Finale & Primaire (kWhef/an, kWhEP/an).

Étiquettes (Lettre A-G Énergie, Lettre A-G Climat).

Estimation des coûts (Min/Max).

4. Conventions de Code pour l'IA
Nommage : Utiliser les termes officiels de la méthode dans le code (ex: U_mur, S_hab, Q_sol, N_adeq) pour faciliter l'audit par rapport à la documentation PDF.

Immutabilité : Les fonctions de calcul doivent être pures (pas d'état global).

Précision : Ne jamais arrondir les résultats intermédiaires. Arrondir uniquement à l'affichage final.

5. Interaction Guidelines & Constraints
Ask me questions to clarify the product requirements, technical requirements, engineering principles, and hard constraints.

Avant de proposer une implémentation complexe ou architecturale, posez systématiquement des questions pour valider les hypothèses, notamment sur :

Le choix du langage (TypeScript vs Python).

La gestion des cas limites (ex: murs inconnus, ponts thermiques par défaut).

La structure des objets JSON d'entrée/sortie.