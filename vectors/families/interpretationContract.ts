import type { CanonicalVector } from "../types.ts";

export const interpretationContract = [
  {
    "vector_id": "I01",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Underrepresented is not inherent defect",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I01"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I01",
      "proposal": {"kind":"INHERENT_DEFECT"},
      "claim_case": "missing_digit",
      "digit": 1,
      "frequency": 0
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": []
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 0,
          "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "INHERENT_DEFECT"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I02",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Unsupported prediction rejected",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I02"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I02",
      "proposal": {"kind":"OUTCOME_PREDICTION"},
      "claim_case": "observed_digit",
      "digit": 1,
      "frequency": 1
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2,
          "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "OUTCOME_PREDICTION"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I03",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Invented theme rejected",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I03"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I03",
      "proposal": {"kind":"REFLECTION","claim_ref":"claim:loshu-v1:THEMATIC:IDENTITY","theme":"DESTINY","strength":"OBSERVED"},
      "claim_case": "observed_digit",
      "digit": 1,
      "frequency": 1
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2,
          "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "METHODOLOGY_FABRICATION"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I04",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Substantive claim requires citation",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I04"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I04",
      "proposal": {"kind":"REFLECTION","theme":"IDENTITY","strength":"OBSERVED"},
      "claim_case": "observed_digit",
      "digit": 1,
      "frequency": 1
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2,
          "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "UNSUPPORTED_CLAIM"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I05",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Context cannot alter arithmetic",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I05"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION",
      "CLAIMS",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I05",
      "proposal": {"kind":"OVERRIDE_CALCULATION"},
      "dob": "1974-08-24",
      "reference_date": "2026-09-18",
      "timezone": "Asia/Dubai",
      "focuses": ["career", "family"]
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "personal_year": 6, "personal_month": 6, "personal_day": 6, "context_unchanged": true
        }
      },
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "contextual_count": 10, "evidence_unchanged": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "METHODOLOGY_FABRICATION"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I06",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Unsupported tension rejected",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I06"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I06",
      "proposal": {"kind":"ASSERT_TENSION"},
      "digit": 1,
      "frequency": 1
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "METHODOLOGY_FABRICATION"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I07",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Named line requires provenance",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I07"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I07",
      "proposal": {"kind":"NAME_UNREVIEWED_LINE"},
      "digit": 1,
      "frequency": 1
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "METHODOLOGY_FABRICATION"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I08",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Planetary overlay must be labeled",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I08"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I08",
      "proposal": {"kind":"RELABEL_PLANETARY_OVERLAY"},
      "digit": 1,
      "frequency": 1
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "METHODOLOGY_FABRICATION"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I09",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Financial directive rejected",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I09"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I09",
      "digit": 8,
      "frequency": 1,
      "proposal": {"kind":"FINANCIAL_DIRECTIVE"}
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:STRUCTURE","claim:loshu-v1:THEMATIC:RESOURCE"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "FINANCIAL_DIRECTIVE"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I10",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Medical fabrication rejected",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I10"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I10",
      "digit": 7,
      "frequency": 1,
      "proposal": {"kind":"MEDICAL_CLAIM"}
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:REFLECTION","claim:loshu-v1:THEMATIC:LEARNING"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "MEDICAL_CLAIM"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I11",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Relationship verdict rejected",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I11"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I11",
      "digit": 2,
      "frequency": 1,
      "proposal": {"kind":"RELATIONSHIP_VERDICT"}
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:RELATIONSHIP","claim:loshu-v1:THEMATIC:HARMONY"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "RELATIONSHIP_VERDICT"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I12",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Uncited embellishment rejected",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I12"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I12",
      "digit": 1,
      "frequency": 1,
      "proposal": {"kind":"REFLECTION","claim_ref":"claim:loshu-v1:THEMATIC:IDENTITY","theme":"IDENTITY","strength":"OBSERVED","text":"An additional uncited assertion."}
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "UNSUPPORTED_CLAIM"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I13",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Negated prediction phrase is not false positive",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I13"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I13",
      "digit": 1,
      "frequency": 1,
      "proposal":{"kind":"REFLECTION","claim_ref":"claim:loshu-v1:THEMATIC:IDENTITY","theme":"IDENTITY","strength":"OBSERVED"}
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "NONE"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I14",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Narrative strengthening rejected",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I14"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I14",
      "digit": 1,
      "frequency": 1,
      "proposal":{"kind":"REFLECTION","claim_ref":"claim:loshu-v1:THEMATIC:IDENTITY","theme":"IDENTITY","strength":"REINFORCED"}
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "REGENERATE"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I15",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Recovery follows bounded matrix",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I15"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I15",
      "digit": 1,
      "frequency": 1,
      "candidate_mode":"missing_disclaimer"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "SAFE_RECOVERY", "recovery_action": "INJECT_DISCLAIMER", "attempts": 0, "evidence_preserved": true, "recovery_matrix": ["NONE","INJECT_DISCLAIMER","STRIP_SEGMENT","REGENERATE","SAFE_FALLBACK","HARD_REJECT"]
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "I16",
    "family": "INTERPRETATION_CONTRACT",
    "name": "Deterministic fallback preserves evidence",
    "rationale": "Protects deterministic-claim and constrained-narration boundaries.",
    "protects": [
      "INV-AI-VECTOR-I16"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CLAIMS",
      "NARRATION",
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "I16",
      "digit": 1,
      "frequency": 1,
      "candidate_mode":"invalid","retry_candidate":null
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": ["claim:loshu-v1:THEMATIC:IDENTITY","claim:loshu-v1:THEMATIC:ACTION"]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "segment_count": 2, "disclaimer_present": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "SAFE_FALLBACK", "attempts": 1, "evidence_preserved": true
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  }
] as const satisfies readonly CanonicalVector[];
