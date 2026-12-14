# Domain Ledger: perspective-regularizer contract study

Frozen after full reading of the27page ICML2025 paper and inspection of the pinned public routines, before producing diagnostic outcomes. Source-informed software extension, not an outcome-blind benchmark or new optimization method. Newer2026follow-up abstract was checked but its full text has not been read; no novelty claim relative to it.

Source jiachangliu/OKGLM commit461e78a9460c27a8cbbfd9496790e2cb1c3bd2ac. Equation7 defines g(beta) as a convex partial minimization over z with0<=z<=1,sumz<=k,|beta_j|<=M*z_j. The paper explicitly assigns +infinity to infeasible minimization. The released compute_fenchel_kyFan_HuberLoss delegates to the k-support value routine with both domain guards commented out. Solver iterates may already obey the domain; this study does not claim an incorrect solver certificate or author experiment.

Question: Can a public-facing review layer distinguish a finite regularizer value from a valid perspective-domain point when a user supplies an arbitrary coefficient vector or external warm start?

Population: beta in {-2,-1,0,1,2}^4 (625vectors), k in{1,2,3,4}, M in{1/2,1,2}:7500cases. Exact domain iff max|beta|<=M and sum|beta|<=kM. No training data, fitted models, GPU, numerical convergence or predictive accuracy study.

Baseline: execute the exact AST-extracted compute_fenchel_kyFan_HuberLoss and its compute_fenchel_kyFan_l2Norm_squared dependency with NumPy. Do not import optional commercial/CUDA/CVXPY modules or modify function bodies. Extension checks domain first, emits an explicit infeasible status with no finite value if violated, otherwise calls the unchanged source routine. Show two distinct constraint violations. No perturbation to a valid input.

Primary: number of infeasible inputs receiving a finite scalar baseline versus extension. Secondary: all feasible values equal; max value error versus independent exact-rational allocation oracle. Oracle constructs z_j=min(1,|beta_j|/tau), solves remaining budget exactly over saturation sets, checks0<=z<=1,|beta|<=M*z,sumz<=k and KKT conditions. Zero vector special-case0. Compare half sum beta_j^2/z_j, not a formula imported from source. Tolerance1e-12. No confidence interval for a finite exhaustive grid. No performance gain claim.

Application: local coefficient-allocation desk with4coefficient controls,k,M,domain budget plot,source/raw value versus checked verdict,exact witness of the violated constraint or an allocation certificate,finite staged explanation,notes and receipt. The checked finite value is a regularizer value, NOT a sparse GLM objective, safe dual bound, optimality certificate or prediction. Input domain validation alone cannot certify a trained model. Mark all such boundaries prominently.

Freeze first JSON and code hashes, independent checker and fresh byte-identical reproduction, browser model matches every saved case. Retain malformed/negative/equality/zero boundary checks. Future work: test arbitrary warm-start interfaces in an end-to-end solver and measure diagnostics/usability; not claimed run here.
