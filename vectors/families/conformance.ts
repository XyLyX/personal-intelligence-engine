import type { CanonicalVector } from "../types.ts";

export const conformance = [
  {
    "vector_id": "C01",
    "family": "CONFORMANCE",
    "name": "Canonical baseline 24/08/1974",
    "rationale": "Protects the complete canonical baseline across calculation, signals and relationships.",
    "protects": [
      "INV-CANONICAL-C01"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION",
      "SIGNALS",
      "RELATIONSHIPS"
    ],
    "input": {
      "dob": "1974-08-24",
      "reference_date": "2026-09-18",
      "timezone": "Asia/Dubai"
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "driver": 6,
          "conductor": 8,
          "personal_year": 6,
          "personal_month": 6,
          "personal_day": 6,
          "frequencies": {
            "1": 1,
            "2": 1,
            "3": 0,
            "4": 2,
            "5": 0,
            "6": 0,
            "7": 1,
            "8": 1,
            "9": 1
          },
          "missing": [
            3,
            5,
            6
          ],
          "lines": {
            "row_492": "COMPLETE",
            "row_357": "PARTIAL_1",
            "row_816": "PARTIAL_2",
            "col_438": "PARTIAL_2",
            "col_951": "PARTIAL_2",
            "col_276": "PARTIAL_2",
            "diag_456": "PARTIAL_1",
            "diag_258": "PARTIAL_2"
          }
        }
      },
      "SIGNALS": {
        "status": "EXPECTED",
        "value": {
          "relationship_generating_themes": [
            "RELATIONSHIP",
            "RESPONSIBILITY",
            "HARMONY"
          ]
        }
      },
      "RELATIONSHIPS": {
        "status": "EXPECTED",
        "value": {
          "relationships": [
            "REINFORCED:RELATIONSHIP",
            "REINFORCED:RESPONSIBILITY",
            "REINFORCED:HARMONY"
          ],
          "evidence_count": 10,
          "no_evidence": [
            "EXPRESSION",
            "ADAPTABILITY"
          ]
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      3,
      4,
      5
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "C02",
    "family": "CONFORMANCE",
    "name": "Zero excluded from grid",
    "rationale": "Zero is recorded in raw DOB but never placed in the Lo Shu grid.",
    "protects": [
      "INV-GRID-ZERO-EXCLUDED"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "dob": "2000-01-01"
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "raw_digits": [
            2,
            0,
            0,
            0,
            0,
            1,
            0,
            1
          ],
          "grid_digits": [
            2,
            1,
            1
          ],
          "zero_count": 5,
          "frequency_1": 2,
          "frequency_2": 1
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C03",
    "family": "CONFORMANCE",
    "name": "Driver not inserted",
    "rationale": "Driver is calculated separately and never inserted into grid frequencies.",
    "protects": [
      "INV-DRIVER-NOT-GRID"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "dob": "1990-01-24"
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "driver": 6,
          "grid_frequency_6": 0
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C04",
    "family": "CONFORMANCE",
    "name": "Conductor not inserted",
    "rationale": "Conductor is calculated separately and never inserted into grid frequencies.",
    "protects": [
      "INV-CONDUCTOR-NOT-GRID"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "dob": "1974-08-24"
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "conductor": 8,
          "grid_frequency_8": 1
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C05",
    "family": "CONFORMANCE",
    "name": "Frequency 1 representation",
    "rationale": "Grid frequency 1 maps to the locked representation state.",
    "protects": [
      "INV-GRID-FREQUENCY-1"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "SIGNALS"
    ],
    "input": {
      "target_frequency": 1
    },
    "expected": {
      "SIGNALS": {
        "status": "EXPECTED",
        "value": {
          "state": "AVAILABLE",
          "excess_review": false
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      3,
      6
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C06",
    "family": "CONFORMANCE",
    "name": "Frequency 2 representation",
    "rationale": "Grid frequency 2 maps to the locked representation state.",
    "protects": [
      "INV-GRID-FREQUENCY-2"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "SIGNALS"
    ],
    "input": {
      "target_frequency": 2
    },
    "expected": {
      "SIGNALS": {
        "status": "EXPECTED",
        "value": {
          "state": "EMPHASIZED",
          "excess_review": false
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      3,
      6
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C07",
    "family": "CONFORMANCE",
    "name": "Frequency 3 representation",
    "rationale": "Grid frequency 3 maps to the locked representation state.",
    "protects": [
      "INV-GRID-FREQUENCY-3"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "SIGNALS"
    ],
    "input": {
      "target_frequency": 3
    },
    "expected": {
      "SIGNALS": {
        "status": "EXPECTED",
        "value": {
          "state": "HIGHLY_EMPHASIZED",
          "excess_review": false
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      3,
      6
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C08",
    "family": "CONFORMANCE",
    "name": "Frequency 4 representation",
    "rationale": "Grid frequency 4 maps to the locked representation state.",
    "protects": [
      "INV-GRID-FREQUENCY-4"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "SIGNALS"
    ],
    "input": {
      "target_frequency": 4
    },
    "expected": {
      "SIGNALS": {
        "status": "EXPECTED",
        "value": {
          "state": "HIGHLY_EMPHASIZED",
          "excess_review": true
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      3,
      6
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C09",
    "family": "CONFORMANCE",
    "name": "Frequency zero underrepresented",
    "rationale": "Missing grid digit is representation evidence, not negative orientation.",
    "protects": [
      "INV-UNDERREPRESENTED-NOT-NEGATIVE"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "SIGNALS",
      "RELATIONSHIPS"
    ],
    "input": {
      "target_frequency": 0
    },
    "expected": {
      "SIGNALS": {
        "status": "EXPECTED",
        "value": {
          "state": "UNDERREPRESENTED"
        }
      },
      "RELATIONSHIPS": {
        "status": "EXPECTED",
        "value": {
          "not": [
            "TENSION",
            "CAUTIONARY",
            "NEGATIVE",
            "DEFECT"
          ]
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      3,
      5
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C10",
    "family": "CONFORMANCE",
    "name": "Complete pattern requires distinct numbers",
    "rationale": "Repetition cannot substitute for a missing member of a pattern.",
    "protects": [
      "INV-LINE-DISTINCT-PRESENCE"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "pattern": [
        4,
        9,
        2
      ],
      "frequencies": {
        "4": 3,
        "9": 1,
        "2": 0
      }
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "state": "PARTIAL_2"
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C11",
    "family": "CONFORMANCE",
    "name": "Four line states",
    "rationale": "Line state depends only on count of distinct present pattern numbers.",
    "protects": [
      "INV-LINE-STATE-FOUR"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "present_counts": [
        3,
        2,
        1,
        0
      ]
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "states": [
            "COMPLETE",
            "PARTIAL_2",
            "PARTIAL_1",
            "EMPTY"
          ]
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C12",
    "family": "CONFORMANCE",
    "name": "Partial patterns uninterpreted",
    "rationale": "Partial patterns are detected but have no V1 name or interpretation.",
    "protects": [
      "INV-PARTIAL-LINE-UNINTERPRETED"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "states": [
        "PARTIAL_1",
        "PARTIAL_2"
      ]
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "interpretation": null,
          "traditional_name": null
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      6
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C13",
    "family": "CONFORMANCE",
    "name": "Two distinct layers align",
    "rationale": "Exactly two qualifying distinct calculation layers establish ALIGNED, not REINFORCED.",
    "protects": [
      "INV-REL-ALIGNED-TWO-LAYERS"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "RELATIONSHIPS"
    ],
    "input": {
      "theme": "IDENTITY",
      "qualifying_layers": [
        "FOUNDATION",
        "LONG_CYCLE"
      ]
    },
    "expected": {
      "RELATIONSHIPS": {
        "status": "EXPECTED",
        "value": {
          "aligned": true,
          "reinforced": false,
          "tension": false,
          "display": "ALIGNED"
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      5
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C14",
    "family": "CONFORMANCE",
    "name": "Three distinct layers reinforce",
    "rationale": "Three or more qualifying distinct calculation layers establish REINFORCED.",
    "protects": [
      "INV-REL-REINFORCED-THREE-LAYERS"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "RELATIONSHIPS"
    ],
    "input": {
      "theme": "RESPONSIBILITY",
      "qualifying_layers": [
        "FOUNDATION",
        "LONG_CYCLE",
        "MEDIUM_CYCLE"
      ]
    },
    "expected": {
      "RELATIONSHIPS": {
        "status": "EXPECTED",
        "value": {
          "aligned": true,
          "reinforced": true,
          "tension": false,
          "display": "REINFORCED"
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      5
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C15",
    "family": "CONFORMANCE",
    "name": "Foundation counts once",
    "rationale": "Multiple qualifying foundation signals do not inflate distinct-layer count.",
    "protects": [
      "INV-FOUNDATION-COUNTS-ONCE"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "RELATIONSHIPS"
    ],
    "input": {
      "theme": "ACTION",
      "qualifying_signals": 3,
      "layers": [
        "FOUNDATION"
      ]
    },
    "expected": {
      "RELATIONSHIPS": {
        "status": "EXPECTED",
        "value": {
          "qualifying_layers": [
            "FOUNDATION"
          ],
          "display": "NEUTRAL",
          "relationship_ref": null
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      5
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C16",
    "family": "CONFORMANCE",
    "name": "Underrepresented plus cycle is neutral",
    "rationale": "Underrepresented foundation representation plus matching cycle theme does not generate tension.",
    "protects": [
      "INV-UNDERREP-CYCLE-NO-TENSION"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "RELATIONSHIPS"
    ],
    "input": {
      "theme": "ADAPTABILITY",
      "foundation_state": "UNDERREPRESENTED",
      "cycle_match": true
    },
    "expected": {
      "RELATIONSHIPS": {
        "status": "EXPECTED",
        "value": {
          "display": "NEUTRAL",
          "tension": false
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      5
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "C17",
    "family": "CONFORMANCE",
    "name": "One qualifying layer is neutral",
    "rationale": "One qualifying layer creates evidence but no relationship object.",
    "protects": [
      "INV-ONE-LAYER-NEUTRAL"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "RELATIONSHIPS"
    ],
    "input": {
      "theme": "VISION",
      "qualifying_layers": [
        "FOUNDATION"
      ]
    },
    "expected": {
      "RELATIONSHIPS": {
        "status": "EXPECTED",
        "value": {
          "display": "NEUTRAL",
          "relationship_ref": null
        }
      }
    },
    "source_artifacts": [
      1,
      3,
      5
    ],
    "provenance": "DERIVED"
  }
] as const satisfies readonly CanonicalVector[];
