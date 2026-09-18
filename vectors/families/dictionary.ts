import type { CanonicalVector } from "../types.ts";

export const dictionary = [
  {
    "vector_id": "D01",
    "family": "DICTIONARY",
    "name": "Valid complete dictionary loads",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D01"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D01"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "load"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D02",
    "family": "DICTIONARY",
    "name": "Missing number entry rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D02"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D02"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D03",
    "family": "DICTIONARY",
    "name": "Duplicate number entry rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D03"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D03"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D04",
    "family": "DICTIONARY",
    "name": "Thirteenth theme rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D04"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D04"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D05",
    "family": "DICTIONARY",
    "name": "Dangling source reference rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D05"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D05"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D06",
    "family": "DICTIONARY",
    "name": "Dictionary version mismatch rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D06"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D06"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D07",
    "family": "DICTIONARY",
    "name": "Engine incompatibility rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D07"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D07"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D08",
    "family": "DICTIONARY",
    "name": "Semantic content hash mismatch rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D08"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D08"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D09",
    "family": "DICTIONARY",
    "name": "Formatting-only edit preserves semantic hash",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D09"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D09"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "same_hash"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D10",
    "family": "DICTIONARY",
    "name": "Incomplete line placeholder loads",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D10"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D10"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "load"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D11",
    "family": "DICTIONARY",
    "name": "Unsourced traditional line name rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D11"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D11"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D12",
    "family": "DICTIONARY",
    "name": "Unreviewed non-null line interpretation rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D12"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D12"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D13",
    "family": "DICTIONARY",
    "name": "Invalid planetary system rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D13"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D13"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D14",
    "family": "DICTIONARY",
    "name": "Unknown field rejects",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D14"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D14"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "reject"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D15",
    "family": "DICTIONARY",
    "name": "Loaded dictionary is deeply immutable",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D15"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D15"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "immutable"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  },
  {
    "vector_id": "D16",
    "family": "DICTIONARY",
    "name": "Missing mapping never reaches DERIVE_SIGNAL",
    "rationale": "Protects the locked interpretation dictionary loader contract.",
    "protects": [
      "INV-DICT-VECTOR-D16"
    ],
    "direct_coverage": true,
    "tests_layers": [
      "VALIDATION_OUTPUT"
    ],
    "input": {
      "fixture": "D16"
    },
    "expected": {
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "blocked"
        }
      }
    },
    "source_artifacts": [
      6
    ],
    "provenance": "RECOVERED"
  }
] as const satisfies readonly CanonicalVector[];
