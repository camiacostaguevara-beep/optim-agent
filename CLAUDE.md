# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Language:** always answer the user in Spanish, including status updates and summaries; code, commits and docs keep their current language.

The repository holds `optim_agent/`, a Python package where an LLM coding-agent CLI (claude, codex or opencode) acts as the sampler/pruner of an Optuna-style black-box optimization study. Everything else at the top level serves it: tests, examples, scripts, docs, benchmarks, paper, plugins.

Other projects of this account do not belong here. Never add them to this public repository.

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
