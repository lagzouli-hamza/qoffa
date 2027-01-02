# Qoffa

**Chno ntyebo lyoum?** On donne un budget pour le mois, le nombre de personnes et une ville. Qoffa propose un menu marocain pour 30 jours et la liste de courses, sans dépasser le budget.

- Petit-déjeuner, déjeuner et dîner, avec quantités et recette
- Courses par semaine, plus la réserve du mois (huile, légumineuses, thé...)
- Prix selon la ville, modifiables en touchant un prix
- Suivi des achats : ce qui est dépensé, ce qui reste à acheter et ce qui restera à la fin du mois
- Le prix vraiment payé remplace l'estimation pour le reste du mois
- Si le budget va être dépassé, les semaines suivantes peuvent devenir moins chères
- Viande, poulet et poisson garantis chaque semaine, couscous le vendredi quand le budget le permet
- Utilisable au souk sans réseau, sur le site et dans l'application Android
- Exclusion des aliments que l'on ne mange pas

## Démarrer

Avec Docker, base MySQL comprise :

```bash
cp .env.example .env   # puis choisir un mot de passe
docker compose up --build
```

L'application est sur http://localhost:8080.

Pour développer, sans installer MySQL (Java 21, Maven et Node 22) :

```bash
cd backend && mvn spring-boot:run     # API sur le port 8080, base H2 en mémoire
cd frontend && npm install && npm run dev
```

## Mettre en ligne

Vercel construit le `Dockerfile` et lance l'application à chaque push sur `main`. Il faut seulement la variable `PORT=8080`. Sans `QOFFA_DB_URL`, la base H2 en mémoire est remplie par Flyway au démarrage : elle ne contient que les recettes et les prix.

L'application s'arrête quand personne ne l'utilise. L'image contient un cache de classes (CDS) pour qu'elle redémarre plus vite.

## Application Android

Le même code React est emballé avec Capacitor (`frontend/android`). L'APK est construit par GitHub Actions, puis installé et ouvert dans un émulateur, avec et sans réseau. Un tag `v*` le publie dans les Releases.

Sans réseau, le menu, la liste et les achats restent disponibles. Les prix payés sont envoyés au serveur quand le réseau revient. Sur iPhone, le site s'installe depuis Safari (Partager, puis « Sur l'écran d'accueil »).

## Comment le menu est construit

Le code est dans `backend/src/main/java/ma/qoffa/planner`, en Java pur, sans Spring.

1. **`MealPlanner.bestMenu`** choisit pour chaque repas la recette la mieux notée. La note part de la qualité du plat et baisse s'il revient trop vite.
2. **`MealPlanner.reduceCost`** compare le total au budget. S'il dépasse, il remplace un plat par un moins cher, en prenant l'échange qui économise le plus en abîmant le moins le menu. Il recommence jusqu'à tenir dans le budget.
3. **`ShoppingCalculator`** arrondit aux quantités que l'on peut acheter (500 g, 1 L) et réutilise les restes la semaine suivante. Le total affiché est donc celui des achats, pas une moyenne.

La même graine (`seed`) donne toujours le même menu, ce qui permet de le tester.

Les achats et les dépenses sont gardés dans le navigateur (`frontend/src/storage.ts`), il n'y a pas encore de compte.

## Organisation

| Dossier | Rôle |
| --- | --- |
| `backend/.../planner` | Règles du menu et des courses |
| `backend/.../catalog` | Recettes, ingrédients, villes et prix, lus avec JPA |
| `backend/.../plan` | API qui crée et recalcule un menu |
| `backend/src/main/resources/db/migration` | Schéma et données, gérés par Flyway |
| `frontend/src` | Interface React et TypeScript |

## API

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET | `/api/cities` | Villes disponibles |
| GET | `/api/catalog?city=Tanja` | Recettes, ingrédients et prix d'une ville |
| POST | `/api/plans` | Crée un menu de 30 jours |
| POST | `/api/plans/cost` | Recalcule un menu après un changement |
| POST | `/api/plans/cheaper` | Rend moins chers les jours à venir, sans toucher aux jours passés |

## Tests

`mvn verify` teste les arrondis, le budget, les exclusions et l'API. GitHub Actions lance les mêmes tests avec H2 puis avec MySQL.

`npm run e2e`, dans `frontend`, utilise l'application comme une vraie personne : changer le budget, un prix, la ville ou un repas, noter ses achats. L'application doit déjà tourner sur le port 8080.

## D'où viennent les prix

- Tomate, pomme de terre, oignon, carotte, poivron : milieu de la fourchette de détail par région, [Sahafat Bladi](https://sahafatbladi.com/182561/morocco-vegetable-prices-today-by-region-cities-casablanca-rabat-fez-agadir-laayoune-november-2026/maroc/), 9 novembre 2026.
- Autres légumes, fruits, viande et sardine : souk de Zaouiat Cheikh, 13 décembre 2026 (Goud). Les légumes sont ajustés à l'écart de prix de la région.
- Poulet : région de Marrakech, octobre 2026.
- Le reste est une estimation, signalée dans l'application et à corriger selon son magasin.

Les quantités par personne sont aussi des estimations.
