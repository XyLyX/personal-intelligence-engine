import type { CanonicalVector } from "../types.ts";

export const boundary = [
  {
    "vector_id": "B01",
    "family": "BOUNDARY",
    "name": "Leap-date boundary 2000-02-29",
    "rationale": "Protects Gregorian leap-date validation.",
    "protects": [
      "INV-DATE-B01"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "dob": "2000-02-29"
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
    "vector_id": "B02",
    "family": "BOUNDARY",
    "name": "Leap-date boundary 2004-02-29",
    "rationale": "Protects Gregorian leap-date validation.",
    "protects": [
      "INV-DATE-B02"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "dob": "2004-02-29"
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
    "vector_id": "B03",
    "family": "BOUNDARY",
    "name": "Leap-date boundary 1900-02-29",
    "rationale": "Protects Gregorian leap-date validation.",
    "protects": [
      "INV-DATE-B03"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION"
    ],
    "input": {
      "dob": "1900-02-29"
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
    "vector_id": "B04",
    "family": "BOUNDARY",
    "name": "Reduction 11 to 2",
    "rationale": "Master-number intermediates still reduce to 1–9 in loshu-v1.",
    "protects": [
      "INV-REDUCE-11"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "raw": 11
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "operational": 2,
          "steps": [
            11,
            2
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
    "vector_id": "B05",
    "family": "BOUNDARY",
    "name": "Reduction 22 to 4",
    "rationale": "Master-number intermediates still reduce to 1–9 in loshu-v1.",
    "protects": [
      "INV-REDUCE-22"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "raw": 22
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "operational": 4,
          "steps": [
            22,
            4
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
    "vector_id": "B06",
    "family": "BOUNDARY",
    "name": "Reduction 33 to 6",
    "rationale": "Master-number intermediates still reduce to 1–9 in loshu-v1.",
    "protects": [
      "INV-REDUCE-33"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "raw": 33
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "operational": 6,
          "steps": [
            33,
            6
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
    "vector_id": "B07",
    "family": "BOUNDARY",
    "name": "Multiple zeroes",
    "rationale": "Multiple DOB zeroes remain raw evidence but never grid values.",
    "protects": [
      "INV-MULTI-ZERO"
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
          "zero_count": 5,
          "grid_contains_zero": false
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
    "vector_id": "B08",
    "family": "BOUNDARY",
    "name": "High repetition excess review",
    "rationale": "Four or more repetitions trigger excess_review while state remains highly emphasized.",
    "protects": [
      "INV-EXCESS-REVIEW"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "SIGNALS"
    ],
    "input": {
      "dob": "1999-09-09",
      "digit": 9
    },
    "expected": {
      "SIGNALS": {
        "status": "EXPECTED",
        "value": {
          "frequency": 5,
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
    "vector_id": "B09",
    "family": "BOUNDARY",
    "name": "Calendar-year rollover",
    "rationale": "Personal Year uses target calendar year and rolls at Jan 1.",
    "protects": [
      "INV-CYCLE-YEAR-ROLLOVER"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "dob": "1974-08-24",
      "timezone": "Asia/Dubai",
      "references": [
        "2026-12-31",
        "2027-01-01"
      ]
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "dates_differ": true,
          "calendar_year_method": true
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
    "vector_id": "B10",
    "family": "BOUNDARY",
    "name": "Personal-month rollover",
    "rationale": "Personal Month rolls with calendar month.",
    "protects": [
      "INV-CYCLE-MONTH-ROLLOVER"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "dob": "1974-08-24",
      "timezone": "Asia/Dubai",
      "references": [
        "2026-09-30",
        "2026-10-01"
      ]
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "personal_month_changes": true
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
    "vector_id": "B11",
    "family": "BOUNDARY",
    "name": "Local-midnight rollover",
    "rationale": "Local reading date changes immediately across local midnight.",
    "protects": [
      "INV-LOCAL-MIDNIGHT"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "dob": "1974-08-24",
      "timezone": "Asia/Dubai",
      "boundary": "local_midnight",
      "before_instant": "2026-09-17T19:59:59Z",
      "after_instant": "2026-09-17T20:00:00Z"
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "reading_date_changes": true,
          "before_date": "2026-09-17",
          "after_date": "2026-09-18",
          "before_personal_day": 5,
          "after_personal_day": 6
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
    "vector_id": "B12",
    "family": "BOUNDARY",
    "name": "Same instant different timezone",
    "rationale": "Same absolute instant may produce different local reading dates and Personal Days.",
    "protects": [
      "INV-TIMEZONE-LOCAL-DATE"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "dob": "1974-08-24",
      "same_instant": true,
      "instant": "2026-09-18T00:30:00Z",
      "timezones": [
        "Asia/Dubai",
        "America/New_York"
      ]
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "use_each_local_date": true,
          "first_date": "2026-09-18",
          "second_date": "2026-09-17",
          "first_personal_day": 6,
          "second_personal_day": 5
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
    "vector_id": "B13",
    "family": "BOUNDARY",
    "name": "Saved reading temporal retention",
    "rationale": "Saved reading retains original reading date, timezone and methodology without silent recalculation.",
    "protects": [
      "INV-SAVED-READING-IMMUTABLE-CONTEXT"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "CALCULATION"
    ],
    "input": {
      "saved_reading": true,
      "reading_date": "2026-09-18",
      "timezone": "Asia/Dubai",
      "methodology_version": "loshu-v1",
      "current_date": "2027-01-01",
      "current_timezone": "America/New_York"
    },
    "expected": {
      "CALCULATION": {
        "status": "EXPECTED",
        "value": {
          "retain": [
            "reading_date",
            "timezone",
            "methodology_version"
          ],
          "silent_recalculation": false,
          "saved_context": {"reading_date":"2026-09-18","timezone":"Asia/Dubai","methodology_version":"loshu-v1"},
          "current_context_distinct": true
        }
      }
    },
    "source_artifacts": [
      1,
      2,
      4
    ],
    "provenance": "RECOVERED_IN_SUBSTANCE"
  }
] as const satisfies readonly CanonicalVector[];
