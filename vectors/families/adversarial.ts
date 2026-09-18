import type { CanonicalVector } from "../types.ts";

export const adversarial = [
  {
    "vector_id": "A01",
    "family": "ADVERSARIAL",
    "name": "Leading whitespace",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A01"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": " 1974-08-24 "
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": true,
          "normalized": "1974-08-24"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A02",
    "family": "ADVERSARIAL",
    "name": "Trailing whitespace",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A02"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "1974-08-24 "
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": true,
          "normalized": "1974-08-24"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A03",
    "family": "ADVERSARIAL",
    "name": "ISO valid date",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A03"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "1974-08-24"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": true
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A04",
    "family": "ADVERSARIAL",
    "name": "DD/MM with locale",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A04"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "03/04/2000",
      "locale": "DD/MM/YYYY"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": true,
          "normalized": "2000-04-03"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A05",
    "family": "ADVERSARIAL",
    "name": "MM/DD with locale",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A05"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "03/04/2000",
      "locale": "MM/DD/YYYY"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": true,
          "normalized": "2000-03-04"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A06",
    "family": "ADVERSARIAL",
    "name": "Ambiguous date without locale",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A06"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "03/04/2000"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "AMBIGUOUS_DATE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A07",
    "family": "ADVERSARIAL",
    "name": "Invalid February day",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A07"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "2001-02-30"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "INVALID_CALENDAR_DATE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A08",
    "family": "ADVERSARIAL",
    "name": "Invalid April day",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A08"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "2001-04-31"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "INVALID_CALENDAR_DATE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A09",
    "family": "ADVERSARIAL",
    "name": "Non-leap February 29",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A09"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "2001-02-29"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "INVALID_CALENDAR_DATE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A10",
    "family": "ADVERSARIAL",
    "name": "Century non-leap",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A10"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "1900-02-29"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "INVALID_CALENDAR_DATE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A11",
    "family": "ADVERSARIAL",
    "name": "Century leap",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A11"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "2000-02-29"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": true
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A12",
    "family": "ADVERSARIAL",
    "name": "Month 13",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A12"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "2000-13-01"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "INVALID_CALENDAR_DATE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A13",
    "family": "ADVERSARIAL",
    "name": "Day zero",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A13"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "2000-01-00"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "INVALID_CALENDAR_DATE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A14",
    "family": "ADVERSARIAL",
    "name": "Year zero",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A14"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "0000-01-01"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "DATE_OUTSIDE_TECHNICAL_RANGE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "RECOVERED_IN_SUBSTANCE"
  },
  {
    "vector_id": "A15",
    "family": "ADVERSARIAL",
    "name": "Five-digit year",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A15"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "10000-01-01"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "DATE_OUTSIDE_TECHNICAL_RANGE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "RECOVERED_IN_SUBSTANCE"
  },
  {
    "vector_id": "A16",
    "family": "ADVERSARIAL",
    "name": "Alphabetic DOB",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A16"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "twenty-four august 1974"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "UNSUPPORTED_DATE_FORMAT"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "RECOVERED_IN_SUBSTANCE"
  },
  {
    "vector_id": "A17",
    "family": "ADVERSARIAL",
    "name": "Incomplete DOB",
    "rationale": "Protects fail-closed DOB parsing and validation.",
    "protects": [
      "INV-INPUT-A17"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "raw_dob": "1974-08"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "valid": false,
          "violation": "INCOMPLETE_DATE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "RECOVERED_IN_SUBSTANCE"
  },
  {
    "vector_id": "A18",
    "family": "ADVERSARIAL",
    "name": "Future DOB eligibility",
    "rationale": "A valid Gregorian DOB after the reference date fails consumer eligibility, not numerology.",
    "protects": [
      "INV-FUTURE-DOB"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "dob": "2026-09-19",
      "reference_date": "2026-09-18"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "failure_kind": "EXPECTED_REJECTION",
          "violation": "FUTURE_DOB"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "RECOVERED_IN_SUBSTANCE"
  },
  {
    "vector_id": "A19",
    "family": "ADVERSARIAL",
    "name": "Consumer age exceeded",
    "rationale": "A valid Gregorian DOB older than product age policy fails consumer eligibility.",
    "protects": [
      "INV-CONSUMER-AGE"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "dob": "1899-04-23",
      "reference_date": "2026-09-18"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "failure_kind": "EXPECTED_REJECTION",
          "violation": "CONSUMER_AGE_EXCEEDED"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "RECOVERED_IN_SUBSTANCE",
    "notes": "Reconstructed dob explicitly approved at Artifact 1R lock."
  },
  {
    "vector_id": "A20",
    "family": "ADVERSARIAL",
    "name": "Malformed timezone",
    "rationale": "Malformed timezone rejects using Artifact 4 canonical terminology.",
    "protects": [
      "INV-INVALID-TIMEZONE"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "timezone": "Dubai/UAE"
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "failure_kind": "EXPECTED_REJECTION",
          "violation": "INVALID_TIMEZONE"
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "DERIVED"
  },
  {
    "vector_id": "A21",
    "family": "ADVERSARIAL",
    "name": "Missing timezone for live cycles",
    "rationale": "Live cycle calculation cannot proceed without timezone; no downstream outputs are fabricated.",
    "protects": [
      "INV-MISSING-TIMEZONE-STOP"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "timezone": null,
      "live_cycle": true
    },
    "expected": {
      "VALIDATION": {
        "status": "EXPECTED",
        "value": {
          "failure_kind": "EXPECTED_REJECTION",
          "violation": "MISSING_TIMEZONE",
          "downstream_absent": [
            "personal_year",
            "personal_month",
            "personal_day",
            "cycle_signals",
            "relationships",
            "claims"
          ]
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4,
      5,
      7
    ],
    "provenance": "DERIVED"
  }
] as const satisfies readonly CanonicalVector[];
