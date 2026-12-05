# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Language:** always answer the user in Spanish, including status updates and summaries; code, commits and docs keep their current language.

The repository holds two unrelated things:

1. **`optim_agent/`**: a Python package where an LLM coding-agent CLI (claude, codex or opencode) acts as the sampler/pruner of an Optuna-style black-box optimization study. Everything else at the top level serves it: tests, examples, scripts, docs, benchmarks, paper, plugins.
2. **`apps/`**: two self-contained single-file HTML apps that run as claude.ai artifacts. Neither uses the Python package.
   - `apps/custodia/`: Custodia, a courier custody-warehouse app.
   - `apps/subastas/`: Martillo, an auction site, branded **C.A.G** («Vende lo que ya no usas») since December 2026. `apps/subastas/app/` packages it as an Android/iOS app with Capacitor 8 (`.github/workflows/app-android.yml` builds a debug APK); its `www/`, `android/`, `ios/` and `node_modules/` are generated and gitignored.

## Python package

### Commands

```bash
pip install -e ".[examples,dev]"     # dev setup (Python >= 3.9); add .[vision] only for MNIST/CIFAR paths
pytest                                # full suite (CI runs it on 3.9, 3.11, 3.13)
pytest tests/test_optim_agent.py::test_name   # single test
pytest -q --cov=optim_agent --cov-report=term-missing --cov-fail-under=85   # coverage gate from CI
ruff check optim_agent tests scripts/check_public_readiness.py scripts/render_classification_benchmarks.py scripts/verify_classification_cumulative_error.py
```

- **Ruff:** only the paths in the command above are linted (the same scope as CI and pre-commit). Settings: line length 100, rules `E4,E7,E9,F`.
- **Missing extras:** if tests fail with `matplotlib` missing, the `examples` extra isn't installed.

### Architecture

The public API (`optim_agent/__init__.py`) is `create_study`, `Study`, `Trial`, `TrialPruned`, `AgentSampler`, `RandomSampler` and `AgentPruner`. The core package has **no runtime dependencies**; keep optional integrations in extras.

**Trial loop (`study.py`)**
- `Study.ask()` calls `sampler.propose(study)`, which returns a dict of proposed params. An empty dict means "sample randomly".
- The objective calls `trial.suggest_float/int/categorical(..., context=...)`. Each call registers the parameter in `study.space` (see `space.py`), then uses the proposed value if it is valid, or samples one otherwise.
- `Study.tell()` records the value and a state: `complete`, `pruned` or `failed`.
- `optimize()` serializes ask/tell under a lock. With `max_concurrency > 1` it runs objectives in a thread pool.

**Storage**
- `storage=` takes a `.json` file, or `.db`/`.sqlite`/`.sqlite3` for `_SQLiteStore`.
- A study resumes from its storage file, and the search space is persisted with it.

**Agent calls**
- `agent.py` builds the CLI command for each backend and runs it as a subprocess with stdin closed. Each backend has its own effort flag: claude `--effort`, codex `-c model_reasoning_effort=`, opencode `--variant`.
- `extract_json` pulls the JSON object out of the reply.

**Samplers (`samplers.py`)**
- `AgentSampler` builds a prompt from the study and parameter `context`, the last `history` trials, an optional `_reasoning` field and a `_note` scratchpad that carries over between trials. It validates the reply against the declared space.
- On a bad reply it retries once. After that it falls back to random sampling, or raises if `fail_closed=True`.
- There is a special path for "cumulative best-so-far error" contexts: anchor proposals, plus a portfolio of proposals when concurrency is above 1.

**Pruner and summary**
- `pruners.py`: the agent decides whether to stop an underperforming trial early. If the agent call fails, it does not prune.
- `summarizer.py`: with `summarize=True`, an agent writes `study.summary` after the last trial.
- `reporting.py` handles result reporting.

**Offline backend:** `backend="mock"` works for the sampler, pruner and summarizer without any CLI. Tests must use it and must never require paid API access or an agent CLI. A new backend must degrade safely when its CLI is missing, times out or returns invalid JSON.

### Tests that check documentation and metadata

Several tests check text in files, not just code, so editing docs can break them.

**`tests/test_public_readiness.py`**
- Checks for required strings in the root `SKILL.md`, `README.md` and `docs/index.html`.
- Runs the code cells of `tutorials/quickstart.ipynb` offline.
- Exercises `scripts/check_public_readiness.py` and `scripts/verify_classification_cumulative_error.py`.

**`tests/test_plugin_manifests.py`**
- The Claude and Codex plugin manifests under `plugins/optim-agent/` must share their metadata, and their version must stay `0.2.0`, matching `pyproject.toml` and `__version__`.
- The plugin `SKILL.md` files must forward to the canonical root `SKILL.md` through relative paths.

**`tests/test_metric_terminology.py`**: classification results must be described as *error* everywhere.

### Contribution rules (from CONTRIBUTING.md)

**Workflow**
- Add a failing test before changing behavior.
- Update the docs in the same PR as the change.
- Open an issue before large API or benchmark changes.

**Benchmarks**
- Benchmark results must record the model id, effort, context policy, trial budget, seeds, search-space version and baseline.
- Tables and figures are generated from committed result data (`docs/assets/*.json`, `scripts/render_*.py`). Never hand-edit reported numbers.

**Never commit:** study databases, agent transcripts or raw provider responses.

## Artifact apps (`apps/`)

There is no build or test tooling: each app is one `index.html` with inline JS. The README next to each app is its spec and changelog; update it when behavior changes.

**Runtime**
- Both apps run in claude.ai through `window.claude.use('db' | 'user' | 'assets' | 'downloads' | 'sample')`.
- Database access rules are declared when the artifact is published, not in the HTML.
- Custodia is published at https://claude.ai/artifact/4DfAbYsxbJmyQFXj6wdyJW and Martillo at https://claude.ai/artifact/KhN88iBRjhoqpuirMGim5z.
- Republishing Martillo must keep its 20 database rules: publish it **without** `capabilities` so they carry forward. They include:
  - Admin-only: `adjudicaciones`, plus the agent and seller-review collections.
  - Public read, admin write: `lotes`, `resultados`, `subasta`, `aprobados`.
  - Each user's own subtree: `ganados/{self}` (read only), `postores/{self}`, `ofertas/{self}`, `publicaciones/{self}` and `reclamos/{self}`.
- Martillo was also edited from another session. Before republishing, read the live version (`Artifact` read) and merge; never overwrite it with an older local copy.

**Separated for now (December 2026):** C.A.G works only with private sellers (`rezago: false` hides the courier, rezago and Custodia features; the code stays and `"rezago": true` brings them back), and Custodia no longer names or links C.A.G. Selling Custodia to a courier while offering it the auction page could look like a conflict of interest. The connection below is how it works when re-enabled.

**Own server (`apps/subastas/puente/`):** a bridge that implements `window.claude.use(...)` on Firebase so the same `index.html` runs on its own domain and in the Capacitor app: Firestore (`update` must deep-merge field by field, like claude.ai), Auth (anonymous session, Google for keeping the account and for the operator via the `reclamarAdmin` function and `ADMIN_CORREOS`), Storage (`/_blob/<id>` maps to `blobs/<id>`), and the `ia` callable function that calls Claude server-side with a daily quota. `firestore.rules`/`storage.rules` mirror the 20 artifact rules; keep them in sync when the artifact rules change. Test with the Firebase emulators (`npm run emular`, project `demo-cag`, `IA_SIMULADA=1`); `www/`, `dist/`, `firebase-web.json` and `.env` files are not committed.

**How the apps connect:** two artifacts cannot share a database.
1. Custodia → Subastas → «Publicar en la página» copies a `custodia-lotes` JSON (lots with their photos as data URLs).
2. The operator pastes it into Martillo's `#panel`, which uploads the photos to its own asset store.
3. In Custodia a lot counts as "published" only after staff confirm it.

**Rules the apps must keep**
- **Legal hold:** auctioning requires 3 calendar months from `ingreso`, no open claim, and either a rezago lot whose whole procedure is recorded (`faltaRezago`: committee, acta, web publication, Procuraduría notice, recovery period of 3 months from publication, ICBF's 15 business days without Colombian holidays, then non-profits) or an external acta (`rezagoExterno`) with a support file and a date after the 3 months.
- **Billing:** Custodia charges the courier 10 % of the net sale (hammer price minus the auction site's commission), capped like recovered shipments, so auctioning never pays more than returning the shipment.
- **Photos:** every shipment and every auction lot must have a photo. In Martillo, every photo a seller uploads gets the C.A.G background (product cut out on-device with u2netp, or the whole photo framed when the cut-out is unreliable); the AI form-filler still sees the originals and the ownership proof is never processed.
- **Owner data in Martillo:** a private-seller lot is never published unless its owner has full name, ID number, mobile, home address and pickup address; on publish the owner record goes to the admin-only `adjudicaciones/_duenos`. Only the operator sees it (card line and «Dueño» block in the lot detail), plus users the operator authorizes: with the Firebase bridge, the `autorizar` function sets the `autorizado` claim and the rules let them read `_duenos` only. Public lots never carry it.
- **Private sellers in Martillo:** no invoice is required. Ownership is proven with an invoice photo or a photo of the item next to a handwritten one-time code; that proof is visible only to the operator and is never copied into the published lot.
- **Pickup and shipping in Martillo:** private sellers must give an exact pickup address. On award, a pickup order goes into the admin-only `adjudicaciones/<lote>` and to the default carrier, by API or with one tap by WhatsApp or email. The address never reaches a public lot. Below `envioGratisDesde` ($300.000) the buyer pays shipping and insurance from `envioTarifas`; from that value shipping is free for the buyer and deducted from the seller's payout. Either way it is shown before sealing the bid, and there is no cash on delivery. Packages are limited by `limites` (30 kg, 120 cm per side, 200 cm combined; volumetric weight = L×W×H/5000). Lots from `altoValorDesde` ($1.000.000) are "Alto valor": only bidders with `aprobados/<id>.altoValor` may bid.
- **Martillo participants:** buyers register with full name, cédula, Colombian mobile and a mandatory delivery address. Sellers must give a home address (`domicilio`), shown only to the operator and offered as the default pickup address. Both authorize a background check, which the operator records in the admin-only `adjudicaciones/_antecedentes` before «Aprobar» appears. Outreach («Llegar al comprador») only publishes in places and messages people who opted in; it never collects people's data from other platforms, and sellers never see channels.
- **Combined lots for resellers in Martillo:** only private-seller lots without bids, up to `combinado.maxBase`, one per seller, from one city (no minimum total by default). Each seller is paid their base price minus the commission, exactly as if it sold alone, and only sees «Vendido»; the site keeps the whole commission (`combinado.descuentoPct` is 0); a reseller discount, if ever set, comes out of the commission and can never exceed it. Logistics follow a collection-route model: one route brings the items not already in the city's warehouse (`adjudicaciones/_logistica`, admin-only) to it, and one consolidated package goes to the reseller, or the reseller picks it up there; the reseller pays the route, the dispatch and insurance, shown before sealing the bid.
- **Buyer groups in Martillo:** any approved buyer can group 3–10 private-seller lots from one city and propose up to `grupo.maxRebaja` (20 %) less; the site discounts `grupo.descuentoPagina` from its commission. The proposal lives in `ofertas/<buyer>.grupos`; the operator panel relays each item to its seller in `decisiones/<seller>.propuestas` (no buyer identity) and the progress to `ganados/<buyer>.grupos`. Before sending, the buyer's page runs a seriousness filter (approved buyer, prices within the cap, `grupo.minTotal`, at most `grupo.maxActivas` open proposals, few withdrawals); the panel relays within seconds and re-checks approval and price range. A private participant-to-participant mailbox is not possible under the db rules (write can never be below read), so delivery goes through the operator panel. A seller accepts only by electronic signature in their own `publicaciones/<uid>` (exact text, last 4 ID digits, timestamp, SHA-256); each accepted item sells at the accepted price minus commission, with combined-lot logistics.
- **Online payments in Martillo:** the winner pays through Wompi, Mercado Pago or ePayco buttons. Only public data (`pagos`: active gateways, Wompi public key, return URL) lives in `config/diseno` or `config.json`; private keys and the Wompi integrity secret never go into the page or the db (the secret stays in the operator's tab memory). Payment links are accepted only from each gateway's https domain. The charge lives in `adjudicaciones/<lote>.pago` and a copy in `ganados/<buyer>`.
- **Sealed bids:** the winner and the amount must never be in a document other bidders can read.
- **Martillo standalone:** Martillo can also run as a static site, configured by `config.json`; the README documents its `apiUrl` payloads.

**What stays out of the repository**
- Generated app builds: `apps/subastas/app/www`, `android`, `ios`, `node_modules`.
- Model binaries in `apps/custodia/ia/` and `apps/subastas/ia/`: they are downloaded by each folder's `descargar.sh` and checked against SHA256SUMS. Martillo publishes `ia/` with the page (pass it in `files` when republishing) for the C.A.G photo background.
- Real photos in `apps/subastas/fotos/` (gitignored).
- User media.

**Testing the apps:** use Playwright with a mocked `window.claude` served from a route. These test harnesses are not committed.
