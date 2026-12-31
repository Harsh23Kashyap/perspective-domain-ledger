# Domain Ledger

An input-domain review extension for the perspective regularizer in optimal sparse GLM research.

[Interactive study](https://harsh23kashyap.github.io/perspective-domain-ledger/)

Liu, Shafiee and Lodi's ICML 2025 paper defines an implicit perspective regularizer through an allocation z. An infeasible allocation problem has value +infinity. The public value routine at pinned OKGLM commit `461e78a9460c27a8cbbfd9496790e2cb1c3bd2ac` assumes valid inputs, with its two domain guards commented out. This project checks arbitrary external coefficients before returning a value, gives specific constraint diagnostics and displays a feasible allocation when one exists.

**This does not show invalid solver iterates or certificates.** It does not train a model, reproduce the paper's solver benchmarks, improve its algorithm or claim novelty relative to the 2026 follow-up. The follow-up abstract was checked; its full text was not read.

## Results

The finite grid has 7,500 cases. Each uses four coefficients drawn from {−2, −1, 0, 1, 2}, k from 1 to 4 and M from {.5, 1, 2}. There are 1,660 feasible and 5,840 infeasible inputs. The raw routine returns a finite scalar for all 5,840 infeasible inputs. The checked layer returns explicit infeasibility/no finite value for those cases and leaves all 1,660 feasible values unchanged. Independent exact-rational allocations and KKT checks agree with all feasible values with zero error on this grid. No sampling confidence interval or generalization claim applies.

## Reproduce

Python 3.12, Node 24 and NumPy 2.4.4:

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python verify_release.py
node check_browser_math.mjs
python3 -m http.server 8000 --directory site
```

The verifier acquires hash-pinned source files, checks scientific/site hashes, runs the independent rational oracle and reproduces first complete result files in a temporary folder. The source routine and its scalar dependency are AST-extracted without changing their bodies. The full OKGLM package and optional commercial/CUDA/CVXPY imports are not executed. Local diagnostic used Python 3.14. CI uses 3.12 within the package's declared range. This isolated routine check is not package-wide compatibility testing.

The initial summary write failed because a NumPy count was not JSON serializable. The case file already existed. The corrected count serialization produced identical case bytes; its hash and failure history remain in failures/first-summary-serialization.json.

## Application boundary

The desk replays a checked finite input grid and computes coefficients/allocation locally. A fractional allocation can be feasible even if beta has more than k nonzero entries: this is a convex regularizer domain, not the original cardinality constraint. The regularizer value is neither a complete GLM objective nor a safe dual bound or global optimality certificate. No predictive performance or solver speed claim is made.

Future work is to attach the guard to a real external warm-start interface, verify full solver traces and safe dual bounds, and test whether the explanation helps users avoid misuse. None of those experiments is claimed completed.

Sources: https://proceedings.mlr.press/v267/liu25bk.html and https://github.com/jiachangliu/OKGLM . See SOURCE_LEDGER.json for exact hashes and reading scope. Source PDF is not redistributed; BSD attribution is retained in third_party/. No author affiliation or recruiting availability is implied.
