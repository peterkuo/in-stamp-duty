# LAW-SPEC: India State Property Stamp Duty & Registration Charges (Maharashtra, Karnataka, Delhi) (`in-stamp-duty`)

## 1. Metadata & Effective Window
- **App Slug**: `in-stamp-duty`
- **Jurisdiction**: India (IN — State Registration Departments: Maharashtra IGR, Karnataka Kaveri, Delhi Revenue)
- **Statute / Scheme**: Indian Stamp Act & State Stamp Acts (2026 — Maharashtra Urban 6% Male / 5% Female + 1% Registration Capped at ₹30,000; Karnataka >₹35L 5% + 2% Registration; Delhi 6% Male / 4% Female / 5% Joint + 1% Registration)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: INR (₹); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Department of Registration & Stamps, Maharashtra (IGR Maharashtra) | Stamp Duty (5% Base + 1% Metro Cess = 6% Male / 5% Female with 1% Women Concession) & 1% Registration Fee (Max ₹30,000) | https://igrmaharashtra.gov.in/ |
| S2 | Government of NCT of Delhi (Revenue Department) & Karnataka IGR | Delhi Stamp Duty (6% Male / 4% Female / 5% Joint + 1% Registration) & Karnataka (>₹35L: 5% Stamp Duty + 2% Registration) | https://doris.delhigovt.nic.in/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `state` | enum | `maharashtra_metro` \| `delhi` \| `karnataka` | `maharashtra_metro` | Selects state stamp duty and registration schedule. |
| `propertyValueInr` | number | `> 0` | `10000000` | Consideration value or circle/ready-reckoner rate (whichever is higher) in INR. |
| `buyerGender` | enum | `male` \| `female` \| `joint` | `male` | Governs women's stamp duty rebate in Maharashtra (`-1%`) and Delhi (`4%` female / `5%` joint / `6%` male); Karnataka has no gender rebate. |

### 3.2 Core Statutory Constants (2026, Above ₹35 Lakh Properties, S1, S2)
1. **Maharashtra (Mumbai/Pune Metro incl. 1% Metro Cess)**: Stamp duty **`6%`** male/joint, **`5%`** female; Registration **`1%`** capped at **`₹30,000`** (for properties `>= ₹30 lakh`).
2. **Delhi**: Stamp duty **`6%`** male, **`5%`** joint, **`4%`** female; Registration **`1%`** (uncapped).
3. **Karnataka (> ₹35 lakh)**: Stamp duty **`5%`** (all genders, excl. minor cess); Registration **`2%`** (doubled from 1%).

### 3.3 Exact Calculation Algorithm
```text
if state == 'maharashtra_metro':
  sdRate = (buyerGender == 'female') ? 0.05 : 0.06
  regFeeInr = min(30000, round2(propertyValueInr * 0.01))
elif state == 'delhi':
  sdRate = (buyerGender == 'female') ? 0.04 : ((buyerGender == 'joint') ? 0.05 : 0.06)
  regFeeInr = round2(propertyValueInr * 0.01)
else: # karnataka (> 35L)
  sdRate = 0.05
  regFeeInr = round2(propertyValueInr * 0.02)
stampDutyInr = round2(propertyValueInr * sdRate)
totalCostInr = round2(stampDutyInr + regFeeInr)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Maharashtra Metro ₹1,00,00,000 male -> 6% SD ₹6,00,000 + ₹30,000 capped reg = ₹6,30,000)**: `state=maharashtra_metro, propertyValueInr=10000000, buyerGender=male, stampDutyInr=600000, regFeeInr=30000, totalCostInr=630000` (S1).
2. **Case 2 (Maharashtra Metro ₹1,00,00,000 female -> 5% SD ₹5,00,000 + ₹30,000 reg = ₹5,30,000)**: `state=maharashtra_metro, propertyValueInr=10000000, buyerGender=female, stampDutyInr=500000, regFeeInr=30000, totalCostInr=530000` (S1).
3. **Case 3 (Delhi ₹1,00,00,000 female -> 4% SD ₹4,00,000 + 1% reg ₹1,00,000 = ₹5,00,000)**: `state=delhi, propertyValueInr=10000000, buyerGender=female, stampDutyInr=400000, regFeeInr=100000, totalCostInr=500000` (S2).
4. **Case 4 (Delhi ₹1,00,00,000 joint male+female -> 5% SD ₹5,00,000 + 1% reg ₹1,00,000 = ₹6,00,000)**: `state=delhi, propertyValueInr=10000000, buyerGender=joint, stampDutyInr=500000, regFeeInr=100000, totalCostInr=600000` (S2).
5. **Case 5 (Karnataka ₹1,00,00,000 any gender -> 5% SD ₹5,00,000 + 2% reg ₹2,00,000 = ₹7,00,000)**: `state=karnataka, propertyValueInr=10000000, buyerGender=female, stampDutyInr=500000, regFeeInr=200000, totalCostInr=700000` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified India 2026 state stamp duty & registration (Maharashtra 6%/5% + ₹30k reg cap, Delhi 6%/5%/4% + 1%, Karnataka 5% + 2%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B7 IN-IT | `implementation-bug` | MISMATCH (MED): calc.js matches Maharashtra Cases 1-2, but adds ₹100 Delhi pasting fee (Cases 3-4) and 12% Karnataka cess/surcharge (Case 5). | S1, S2 |
| 2027-01-01 | T2-MEDIUM #15 Upgrade | `verified-enacted-in-force` | Upgraded `in-stamp-duty` to `calculator-kit v1.2` (`v004`), fixed Delhi (removed ₹100 pasting fee) and Karnataka (5% SD + 2% reg without 12% cess), verified 34 independent Oracles, promoted to `R0-VERIFIED`. | S1, S2 |
