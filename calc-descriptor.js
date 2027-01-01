'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "in-stamp-duty",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IN",
    "jurisdiction": "India — State Registration Departments (Maharashtra IGR, Delhi Revenue, Karnataka Kaveri)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "IGR Maharashtra, Govt. of NCT of Delhi (Revenue Dept.) & Karnataka IGR",
    "officialUrl": "https://igrmaharashtra.gov.in/",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Kolkata",
    "sources": [
      "Department of Registration & Stamps, Maharashtra (IGR Maharashtra) — 2026 Urban Metro Stamp Duty (6% Male/Joint, 5% Female incl. 1% Metro Cess & 1% Women Concession) + 1% Registration Fee capped at ₹30,000.",
      "Government of NCT of Delhi (Revenue Department) — 2026 Stamp Duty (6% Male, 5% Joint, 4% Female) + 1% Registration Fee.",
      "Karnataka Department of Stamps & Registration (Kaveri) — 2026 Schedule (> ₹35 Lakh): 5% Stamp Duty (all genders, excl. minor cess) + 2% Registration Fee."
    ],
    "exclusions": [
      "Covers Maharashtra Metro (Mumbai/Pune incl. 1% Metro Cess), Delhi standard schedule, and Karnataka (> ₹35 lakh base schedule). Excludes Karnataka <= ₹35 lakh concessional tiers, optional local surcharges/cesses, and other Indian states.",
      "Does not include legal/advocate drafting fees, home loan processing fees, franking/e-SBTR bank charges, or GST on under-construction properties."
    ],
    "assumptions": [
      "All INR amounts are computed in exact integer paise (₹1 = 100 paise) with HALF_UP rounding to 2 decimal places.",
      "Property value represents the higher of agreement consideration value or government circle/ready-reckoner rate."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "in-stamp-duty-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "in2026"
    }
  ],
  "format": {
    "currency": "INR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "state",
      "type": "enum",
      "options": [
        "maharashtra_metro",
        "delhi",
        "karnataka"
      ],
      "default": "maharashtra_metro",
      "privacy": "private",
      "required": true
    },
    {
      "id": "propertyValueInr",
      "type": "money",
      "min": "100",
      "max": "1000000000000",
      "default": "10000000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "buyerGender",
      "type": "enum",
      "options": [
        "male",
        "female",
        "joint"
      ],
      "default": "male",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "in2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "four": "4",
      "five": "5",
      "six": "6",
      "hundred": "100",
      "tenThousand": "10000",
      "mhRegCapPaise": "3000000",
      "mhRegCapThresholdPaise": "300000000",
      "validStateTable": {
        "maharashtra_metro": "1",
        "delhi": "1",
        "karnataka": "1"
      },
      "isMhTable": {
        "maharashtra_metro": "1",
        "delhi": "0",
        "karnataka": "0"
      },
      "isDelhiTable": {
        "maharashtra_metro": "0",
        "delhi": "1",
        "karnataka": "0"
      },
      "validGenderTable": {
        "male": "1",
        "female": "1",
        "joint": "1"
      },
      "isFemaleTable": {
        "male": "0",
        "female": "1",
        "joint": "0"
      },
      "isJointTable": {
        "male": "0",
        "female": "0",
        "joint": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "guardValue",
      "op": "round.clamp",
      "args": [
        "$in.propertyValueInr"
      ],
      "hardMin": "100",
      "hardMax": "1000000000000",
      "errorField": "propertyValueInr"
    },
    {
      "id": "stateValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validStateTable",
        "$in.state"
      ]
    },
    {
      "id": "guardState",
      "op": "round.clamp",
      "args": [
        "$n.stateValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "state"
    },
    {
      "id": "genderValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validGenderTable",
        "$in.buyerGender"
      ]
    },
    {
      "id": "guardGender",
      "op": "round.clamp",
      "args": [
        "$n.genderValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "buyerGender"
    },
    {
      "id": "isMhNum",
      "op": "lookup.exact",
      "args": [
        "$p.isMhTable",
        "$in.state"
      ],
      "requires": [
        "$n.guardState"
      ]
    },
    {
      "id": "isMh",
      "op": "logic.eq",
      "args": [
        "$n.isMhNum",
        "$p.one"
      ]
    },
    {
      "id": "isDelhiNum",
      "op": "lookup.exact",
      "args": [
        "$p.isDelhiTable",
        "$in.state"
      ],
      "requires": [
        "$n.guardState"
      ]
    },
    {
      "id": "isDelhi",
      "op": "logic.eq",
      "args": [
        "$n.isDelhiNum",
        "$p.one"
      ]
    },
    {
      "id": "isFemaleNum",
      "op": "lookup.exact",
      "args": [
        "$p.isFemaleTable",
        "$in.buyerGender"
      ],
      "requires": [
        "$n.guardGender"
      ]
    },
    {
      "id": "isFemale",
      "op": "logic.eq",
      "args": [
        "$n.isFemaleNum",
        "$p.one"
      ]
    },
    {
      "id": "isJointNum",
      "op": "lookup.exact",
      "args": [
        "$p.isJointTable",
        "$in.buyerGender"
      ],
      "requires": [
        "$n.guardGender"
      ]
    },
    {
      "id": "isJoint",
      "op": "logic.eq",
      "args": [
        "$n.isJointNum",
        "$p.one"
      ]
    },
    {
      "id": "mhSdRate",
      "op": "logic.if",
      "args": [
        "$n.isFemale",
        "$p.five",
        "$p.six"
      ]
    },
    {
      "id": "dlNonFemaleRate",
      "op": "logic.if",
      "args": [
        "$n.isJoint",
        "$p.five",
        "$p.six"
      ]
    },
    {
      "id": "dlSdRate",
      "op": "logic.if",
      "args": [
        "$n.isFemale",
        "$p.four",
        "$n.dlNonFemaleRate"
      ]
    },
    {
      "id": "dlOrKaSdRate",
      "op": "logic.if",
      "args": [
        "$n.isDelhi",
        "$n.dlSdRate",
        "$p.five"
      ]
    },
    {
      "id": "sdRateRaw",
      "op": "logic.if",
      "args": [
        "$n.isMh",
        "$n.mhSdRate",
        "$n.dlOrKaSdRate"
      ]
    },
    {
      "id": "stampDutyRatePct",
      "op": "math.add",
      "args": [
        "$n.sdRateRaw",
        "$p.zero"
      ]
    },
    {
      "id": "dlOrKaMaleSdRate",
      "op": "logic.if",
      "args": [
        "$n.isDelhi",
        "$p.six",
        "$p.five"
      ]
    },
    {
      "id": "maleSdRateRaw",
      "op": "logic.if",
      "args": [
        "$n.isMh",
        "$p.six",
        "$n.dlOrKaMaleSdRate"
      ]
    },
    {
      "id": "stampDutyInr",
      "op": "math.mulDivRound",
      "args": [
        "$in.propertyValueInr",
        "$n.stampDutyRatePct",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardValue",
        "$n.guardState",
        "$n.guardGender"
      ]
    },
    {
      "id": "maleStampDutyInr",
      "op": "math.mulDivRound",
      "args": [
        "$in.propertyValueInr",
        "$n.maleSdRateRaw",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardValue",
        "$n.guardState",
        "$n.guardGender"
      ]
    },
    {
      "id": "onePctFee",
      "op": "math.mulDivRound",
      "args": [
        "$in.propertyValueInr",
        "$p.one",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardValue"
      ]
    },
    {
      "id": "twoPctFee",
      "op": "math.mulDivRound",
      "args": [
        "$in.propertyValueInr",
        "$p.two",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardValue"
      ]
    },
    {
      "id": "mhFeeExceedsCap",
      "op": "logic.gt",
      "args": [
        "$n.onePctFee",
        "$p.mhRegCapPaise"
      ]
    },
    {
      "id": "mhRegFee",
      "op": "logic.if",
      "args": [
        "$n.mhFeeExceedsCap",
        "$p.mhRegCapPaise",
        "$n.onePctFee"
      ]
    },
    {
      "id": "dlOrKaRegFee",
      "op": "logic.if",
      "args": [
        "$n.isDelhi",
        "$n.onePctFee",
        "$n.twoPctFee"
      ]
    },
    {
      "id": "regFeeRaw",
      "op": "logic.if",
      "args": [
        "$n.isMh",
        "$n.mhRegFee",
        "$n.dlOrKaRegFee"
      ]
    },
    {
      "id": "regFeeInr",
      "op": "math.add",
      "args": [
        "$n.regFeeRaw",
        "$p.zero"
      ]
    },
    {
      "id": "isAtOrAbove30L",
      "op": "logic.gte",
      "args": [
        "$in.propertyValueInr",
        "$p.mhRegCapThresholdPaise"
      ],
      "requires": [
        "$n.guardValue"
      ]
    },
    {
      "id": "isRegFeeCapped",
      "op": "logic.and",
      "args": [
        "$n.isMh",
        "$n.isAtOrAbove30L"
      ]
    },
    {
      "id": "totalCostInr",
      "op": "math.add",
      "args": [
        "$n.stampDutyInr",
        "$n.regFeeInr"
      ]
    },
    {
      "id": "maleTotalCostInr",
      "op": "math.add",
      "args": [
        "$n.maleStampDutyInr",
        "$n.regFeeInr"
      ]
    },
    {
      "id": "savingsVsMaleInr",
      "op": "math.sub",
      "args": [
        "$n.maleTotalCostInr",
        "$n.totalCostInr"
      ]
    },
    {
      "id": "totalOutlayInr",
      "op": "math.add",
      "args": [
        "$in.propertyValueInr",
        "$n.totalCostInr"
      ],
      "requires": [
        "$n.guardValue"
      ]
    },
    {
      "id": "regFeeEffectiveBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.regFeeInr",
        "$p.tenThousand",
        "$in.propertyValueInr"
      ],
      "requires": [
        "$n.guardValue"
      ]
    },
    {
      "id": "effectiveTotalBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalCostInr",
        "$p.tenThousand",
        "$in.propertyValueInr"
      ],
      "requires": [
        "$n.guardValue"
      ]
    }
  ],
  "outputs": [
    {
      "id": "stampDutyInr",
      "ref": "$n.stampDutyInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "regFeeInr",
      "ref": "$n.regFeeInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalCostInr",
      "ref": "$n.totalCostInr",
      "type": "money",
      "primary": true
    },
    {
      "id": "stampDutyRatePct",
      "ref": "$n.stampDutyRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "regFeeEffectiveBps",
      "ref": "$n.regFeeEffectiveBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "effectiveTotalBps",
      "ref": "$n.effectiveTotalBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "maleTotalCostInr",
      "ref": "$n.maleTotalCostInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "savingsVsMaleInr",
      "ref": "$n.savingsVsMaleInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalOutlayInr",
      "ref": "$n.totalOutlayInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "isRegFeeCapped",
      "ref": "$n.isRegFeeCapped",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
