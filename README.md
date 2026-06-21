# Sanaga Basin Command — OAD (Couche de Prescription)

Poste de conduite web de l'**Outil d'Aide à la Décision (OAD)** pour la gestion
coordonnée des **quatre barrages-réservoirs** du bassin de la Sanaga
(Lom Pangar, Mbakaou, Mapé, Bamendjin), opéré par **Electricity Development
Corporation (EDC)**.

Ce n'est pas un tableau de bord d'affichage : c'est une **interface industrielle
d'aide à la décision**. L'opérateur y visualise les prévisions
(**L'Oracle**, SARIMAX), lit les prescriptions d'optimisation
(**Prescriptions**, MPC avec délais d'acheminement) et teste des scénarios
**What-If** pour piloter les lâchers en période d'étiage — le tout autour du
graphe de propagation **time-lag** du bassin (du lâcher amont jusqu'à Édéa).

> Par défaut, l'application tourne **hors-ligne** sur des **données simulées
> déterministes**. Aucun backend n'est requis pour la démonstration.

---

## Surfaces (architecture 4 couches → 4 écrans)

- **Supervision** — topologie du bassin (vecteurs de flux animés), rail d'état
  des réservoirs, KPIs (débit Édéa, génération, saturation, santé).
- **L'Oracle** — prévision QE (P50 + bande P10–P90 + overlay historique),
  bascule de régime **Moyen / Sec / Humide**, pic attendu, fiabilité, anomalies,
  impacts aval, aperçu spatial.
- **Prescriptions** — actions MPC par réservoir (MAINTENIR / OUVRIR / RÉDUIRE)
  avec **Valider → Appliquer**, état du système, **diagramme de routage
  propagationnel** (par délai d'acheminement).
- **Simulateur** — contrôles de lâchers (4 sliders), conformité & avertissements
  (débit écologique, seuil de crue), comparaison **Oracle vs Simulé**
  (Débit / Énergie), pic / puissance / profil de risque.

Un **arrêt d'urgence** (machine à 2 paliers) est accessible depuis la barre
latérale.

---

## Stack technique

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (CSS-first, tokens **OKLCH** + tokens de statut)
- **Apache ECharts** (dataviz) — wrapper client tree-shaké
- **Zustand** (état client / opérateur) + **TanStack Query** (cache des données)
- **next-intl** — internationalisation **FR / EN** (préfixe de locale dans l'URL)
- **next-themes** — thème clair / sombre / système
- **shadcn/ui** (primitives, style *new-york*) — incluses dans le dépôt

---

## Prérequis & lancement

- **Node.js ≥ 18.18** (recommandé : 20 LTS), **npm**

```bash
npm install
npm run dev
```

Ouvrir **http://localhost:3000** — la racine redirige vers `/fr`, puis
`/fr/supervision`. Langue commutable (FR / EN) et thème dans la barre supérieure.

### Scripts

| Script              | Rôle                                     |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Serveur de développement (HMR)           |
| `npm run build`     | Build de production                      |
| `npm run start`     | Serveur de production (après `build`)    |
| `npm run lint`      | ESLint (config Next.js)                  |
| `npm run typecheck` | Vérification TypeScript (`tsc --noEmit`) |

---

## Structure

```
src/
  app/[locale]/
    (auth)/                 login, forgot-password
    (protected)/            shell (sidebar + topbar + arrêt d'urgence)
      supervision/  oracle/  prescriptions/  simulateur/  parametres/
    layout.tsx              racine (html/body, polices, providers)
    page.tsx                redirection -> /supervision
  components/
    charts/echart.tsx       wrapper ECharts (init/resize/dispose, setOption)
    features/
      supervision/          topologie, rail d'état, KPIs
      oracle/               graphe P10–P90, toolbar, métriques, anomalies, impacts
      prescriptions/        cartes d'action MPC, état système, routage
      simulator/            contrôles, conformité, projection, métriques
    layout/                 sidebar, topbar, logos, bascules, arrêt d'urgence
    status-pill.tsx         pastille de statut partagée
  stores/                   basin, oracle, prescription, simulator, ui (Zustand)
  config/
    barrages.ts             métadonnées des 4 ouvrages
    basin-graph.ts          graphe time-lag (Image de propagation) -> source unique
    navigation.ts, site.ts
  hooks/                    use-chart-theme, use-forecast, ...
  lib/
    api/                    client (mock + points d'API), barrages, forecast,
                            prescriptions, simulation (lag-aware)
    status.ts               statuts opérationnels + jetons de couleur
    utils.ts                cn + formateurs
  types/                    barrage, forecast, basin, prescription, simulation
  i18n/                     routing, navigation, request (next-intl)
locales/                    fr.json, en.json (parité de clés)
```

---

## État (Zustand) vs données (TanStack Query)

Frontière nette :

- **TanStack Query** — récupération/cache des données serveur (séries,
  prévisions) via `lib/api/*`. Voir `hooks/use-forecast.ts`.
- **Zustand** (`src/stores/`) — état **client/opérateur** : réservoir
  sélectionné, **Live Sync**, régime/modèle de L'Oracle, **staging des
  prescriptions** (pending → validated → applied), sliders + conformité du
  simulateur, arrêt d'urgence.

## Dataviz (ECharts)

- Wrapper unique `components/charts/echart.tsx` : `"use client"`, init sur ref,
  `setOption` réactif, `ResizeObserver`, libération à l'unmount, enregistrement
  **tree-shaké** (Line / Lines / Scatter / Bar / Graph / Gauge / Custom +
  composants + Canvas).
- ECharts dessine sur **canvas** et ne résout pas les variables CSS : le hook
  `hooks/use-chart-theme.ts` lit les tokens OKLCH du `:root` au runtime et se
  re-synchronise au changement de thème.
- Bande P10–P90 = deux aires empilées (base `p10` transparente + `bandWidth`
  teintée). Topologie / routage = `lines` (flux animés) + `scatter` (nœuds).

## Topologie time-lag

`config/basin-graph.ts` encode la topologie canonique du bassin (4 barrages +
stations jusqu'à **Édéa E0**) avec le **délai d'acheminement** de chaque nœud.
Source unique alimentant : la topologie (Supervision), le routage
(Prescriptions) et la projection décalée (Simulateur, `lib/api/simulation.ts`).

---

## Données : simulation vs API réelle

La couche d'accès (`src/lib/api/`) est l'unique frontière avec le backend.

- **Mode simulation (défaut)** : actif tant que `NEXT_PUBLIC_API_BASE_URL` n'est
  pas défini. Séries, prévisions, prescriptions et scénarios sont **déterministes**.
- **API réelle** : `cp .env.example .env.local`, renseigner
  `NEXT_PUBLIC_API_BASE_URL`, puis remplacer le corps de `fetchReservoirSeries`,
  `fetchForecast`, `fetchPrescriptions`, `runBasinScenario` par les `fetch(...)`
  correspondants. Composants, hooks et stores restent inchangés (ils dépendent
  du **contrat de types**, pas de la source).

## Authentification (points d'intégration)

Stub prêt à brancher sur **Auth.js (NextAuth v5)** : `src/lib/auth.ts`
(instanciation), garde dans `(protected)/layout.tsx`, `signIn` dans
`login-form.tsx`, matcher dans `src/middleware.ts`.

## Assets de marque

Substituts à remplacer par les visuels officiels EDC : `public/edc-logo.svg`,
`public/edc-logo-mark.svg`, `public/images/sanaga-basin.jpg`. Le chrome utilise
un emblème **SVG inline** (`components/layout/logo.tsx`) adaptatif au thème.

---

## Notes

- Les primitives `components/ui/` sont **incluses** : installation et exécution
  **sans accès réseau** (hors `npm install`) ni étape `shadcn add`.
- **i18n + App Router** : dans un *Server Component asynchrone*, utiliser
  `getTranslations` (await) ; le hook `useTranslations` est réservé aux
  composants synchrones. Navigation via `@/i18n/navigation` (sauf `notFound`).
- Données simulées ⇒ chiffres **plausibles mais non officiels**.
