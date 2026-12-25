# Contributing

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

Follow the [quick start](README.md#quick-start) first. It covers prerequisites, installing and running the app.

### Flood reports (optional)

The report form and live reports need Postgres. For local development:

```bash
docker run --name lunop-db -e POSTGRES_DB=lunop -e POSTGRES_PASSWORD=<password> -p 5432:5432 -d postgres:16
psql "postgres://postgres:<password>@localhost:5432/lunop" -f web/db/schema.sql
```

Then create `web/.env.local` with `DATABASE_URL` (the connection string above) and `IP_SALT` (any random string, used to hash reporter IPs).

## Make targets

| Target | What it does | Outputs |
|---|---|---|
| `make setup` | Install dependencies (`uv sync`, `npm install`) | `pipeline/.venv`, `web/node_modules` |
| `make data` | Download, verify and build CCHAIN data | `data/raw/`, `data/processed/*.parquet`, `web/public/data/barangays.geojson` |
| `make osm` | Fetch OpenStreetMap layers (one-time) | `web/public/data/facilities.geojson`, `waterways.geojson` |
| `make train` | Compare rain sources, fit the models | `pipeline/models/rain_scale.json`, `model.json` |
| `make evaluate` | Back-test, event study, leave-one-event-out, Zamboanga check | `web/public/data/performance.json`, `pipeline/models/thresholds.json`, `pipeline/reports/backtest.md` |
| `make replay` | Build past-storm replays | `web/public/data/replay/*.json` |
| `make live` | Today's forecast from Open-Meteo (also runs daily in GitHub Actions) | `web/public/data/forecast.json` |
| `make web` | Run the app in development | http://localhost:3000 |
| `make test` | Run all tests | |
| `make all` | `setup`, `data`, `train`, `evaluate`, `replay` | |

## Repository layout

```
lunop/
├── pipeline/   Python: data, model, evaluation (uv project; lunop/ package, tests/, models/, reports/)
├── web/        Next.js app (app/ routes, components/, lib/ decision rules, public/data/ model outputs)
├── eda/        exploratory notebooks (separate uv project)
├── docs/       PRD, TRD, FINDINGS, DATA, REFERENCES
├── data/       raw/, interim/, processed/, external/ (gitignored)
└── Makefile
```

The [TRD](docs/TRD.md#3-repository-layout) describes each module. For the notebooks, see [eda/README.md](eda/README.md).

## Making changes

1. Branch off `main` with a type prefix, such as `feat/map-layers` or `docs/readme`.
2. Do not hand-edit generated files in `web/public/data/` (all except `config.json`) or `pipeline/models/`. Change the pipeline, rerun the matching make target and commit the new output.
3. Update the docs your change affects. Column changes go in [DATA](docs/DATA.md), design changes in the [TRD](docs/TRD.md).
4. Run the checks. No CI runs them on pull requests.

   ```bash
   make test
   cd web && npm run lint
   ```

5. Open a pull request. `main` does not accept direct pushes.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/) with an optional scope, usually `web`, `pipeline` or `data`:

```
feat(web): add branded 404, error and offline pages
fix(pipeline): <what was wrong>
docs: <what changed>
```
