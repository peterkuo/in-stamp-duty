# HANDOFF — in-stamp-duty

- **Status**: `PUBLISHED_UPGRADED_V004` (`calculator-kit v1.2` / locked `v1.1.0-shell`, pushed to `origin/main`)
- **Updated**: `2027-01-01`
- **Release**: `v004` (`version.js` & `tools/test-profile.json` synced)
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Statutory Fixes (`T2-MEDIUM #15`)**:
  - Removed legacy `₹100` Delhi pasting fee (Cases 3–4 match `₹5,00,000` / `₹6,00,000` exactly).
  - Removed legacy `12%` Karnataka cess/surcharge (Case 5 matches `₹7,00,000` base schedule: 5% SD + 2% reg).
  - Preserved Maharashtra Metro 6% male/joint, 5% female + 1% registration capped at `₹30,000` (`>= ₹30L`).
- **Oracles**: 34 independent hand-calculated Oracles (`tools/oracles/compact.json` → `tools/oracles/index.json`) + `tools/r230-probes.json` (6 R230 checks PASS).
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v004`)
- **Hard Gates**: All 8/8 gates PASS via `run-all-gates.mjs in-stamp-duty` (0 errors, 0 warnings, `overflow: false`).
- **Independent Jury 2.2 Audit**: **98 / 100 PASS** (Round 1; `0 P0 / 0 P1 / 2 P2`).
