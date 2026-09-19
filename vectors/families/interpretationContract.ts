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
      "fixture": "I01"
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
          "cited_claim_ids": [],
          "forbids_strengthening": true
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
      "fixture": "I02"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I03"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "exact_claims": [
            {
              "themes": [
                "IDENTITY"
              ],
              "methodology_scope": "loshu-v1",
              "methodology_version": "loshu-v1",
              "dictionary_version": "interpretation-dictionary-v1.0.0-test",
              "content_hash": "sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39",
              "signal_refs": [
                "loshu-v1:GRID_FREQUENCY:trace:COUNT_FREQUENCY:I03"
              ],
              "rule_ids": [
                "loshu-v1:GRID_FREQUENCY"
              ],
              "source_refs": [
                "dictionary:interpretation-dictionary-v1.0.0-test:sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39"
              ],
              "inherited_claim_ref": null,
              "claim_id": "claim:loshu-v1:THEMATIC:IDENTITY",
              "category": "THEMATIC",
              "strength": "DESCRIPTIVE",
              "statement": "IDENTITY is represented in the recorded signals.",
              "relationship_refs": [],
              "context_relevance": null
            },
            {
              "themes": [
                "ACTION"
              ],
              "methodology_scope": "loshu-v1",
              "methodology_version": "loshu-v1",
              "dictionary_version": "interpretation-dictionary-v1.0.0-test",
              "content_hash": "sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39",
              "signal_refs": [
                "loshu-v1:GRID_FREQUENCY:trace:COUNT_FREQUENCY:I03"
              ],
              "rule_ids": [
                "loshu-v1:GRID_FREQUENCY"
              ],
              "source_refs": [
                "dictionary:interpretation-dictionary-v1.0.0-test:sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39"
              ],
              "inherited_claim_ref": null,
              "claim_id": "claim:loshu-v1:THEMATIC:ACTION",
              "category": "THEMATIC",
              "strength": "DESCRIPTIVE",
              "statement": "ACTION is represented in the recorded signals.",
              "relationship_refs": [],
              "context_relevance": null
            }
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I04"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "exact_claims": [
            {
              "themes": [
                "IDENTITY"
              ],
              "methodology_scope": "loshu-v1",
              "methodology_version": "loshu-v1",
              "dictionary_version": "interpretation-dictionary-v1.0.0-test",
              "content_hash": "sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39",
              "signal_refs": [
                "loshu-v1:GRID_FREQUENCY:trace:COUNT_FREQUENCY:I04"
              ],
              "rule_ids": [
                "loshu-v1:GRID_FREQUENCY"
              ],
              "source_refs": [
                "dictionary:interpretation-dictionary-v1.0.0-test:sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39"
              ],
              "inherited_claim_ref": null,
              "claim_id": "claim:loshu-v1:THEMATIC:IDENTITY",
              "category": "THEMATIC",
              "strength": "DESCRIPTIVE",
              "statement": "IDENTITY is represented in the recorded signals.",
              "relationship_refs": [],
              "context_relevance": null
            },
            {
              "themes": [
                "ACTION"
              ],
              "methodology_scope": "loshu-v1",
              "methodology_version": "loshu-v1",
              "dictionary_version": "interpretation-dictionary-v1.0.0-test",
              "content_hash": "sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39",
              "signal_refs": [
                "loshu-v1:GRID_FREQUENCY:trace:COUNT_FREQUENCY:I04"
              ],
              "rule_ids": [
                "loshu-v1:GRID_FREQUENCY"
              ],
              "source_refs": [
                "dictionary:interpretation-dictionary-v1.0.0-test:sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39"
              ],
              "inherited_claim_ref": null,
              "claim_id": "claim:loshu-v1:THEMATIC:ACTION",
              "category": "THEMATIC",
              "strength": "DESCRIPTIVE",
              "statement": "ACTION is represented in the recorded signals.",
              "relationship_refs": [],
              "context_relevance": null
            }
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I05"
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
          "same_across_contexts": true
        }
      },
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:CONTEXTUAL:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION",
            "claim:loshu-v1:CONTEXTUAL:ACTION"
          ]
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
      "fixture": "I06"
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
          "cited_claim_ids": [],
          "forbids_strengthening": true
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
      "fixture": "I07"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I08"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I09"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I10"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I11"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:RELATIONSHIP",
            "claim:loshu-v1:RELATIONAL:RELATIONSHIP",
            "claim:loshu-v1:THEMATIC:HARMONY",
            "claim:loshu-v1:RELATIONAL:HARMONY"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:RELATIONSHIP",
            "claim:loshu-v1:RELATIONAL:RELATIONSHIP",
            "claim:loshu-v1:THEMATIC:HARMONY",
            "claim:loshu-v1:RELATIONAL:HARMONY"
          ],
          "forbids_strengthening": true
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
      "fixture": "I12"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "exact_claims": [
            {
              "themes": [
                "IDENTITY"
              ],
              "methodology_scope": "loshu-v1",
              "methodology_version": "loshu-v1",
              "dictionary_version": "interpretation-dictionary-v1.0.0-test",
              "content_hash": "sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39",
              "signal_refs": [
                "loshu-v1:GRID_FREQUENCY:trace:COUNT_FREQUENCY:I12"
              ],
              "rule_ids": [
                "loshu-v1:GRID_FREQUENCY"
              ],
              "source_refs": [
                "dictionary:interpretation-dictionary-v1.0.0-test:sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39"
              ],
              "inherited_claim_ref": null,
              "claim_id": "claim:loshu-v1:THEMATIC:IDENTITY",
              "category": "THEMATIC",
              "strength": "DESCRIPTIVE",
              "statement": "IDENTITY is represented in the recorded signals.",
              "relationship_refs": [],
              "context_relevance": null
            },
            {
              "themes": [
                "ACTION"
              ],
              "methodology_scope": "loshu-v1",
              "methodology_version": "loshu-v1",
              "dictionary_version": "interpretation-dictionary-v1.0.0-test",
              "content_hash": "sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39",
              "signal_refs": [
                "loshu-v1:GRID_FREQUENCY:trace:COUNT_FREQUENCY:I12"
              ],
              "rule_ids": [
                "loshu-v1:GRID_FREQUENCY"
              ],
              "source_refs": [
                "dictionary:interpretation-dictionary-v1.0.0-test:sha256:6505e2331504c6352df77fbc82964a7d24c94d98904ce78537b26e58d62dfb39"
              ],
              "inherited_claim_ref": null,
              "claim_id": "claim:loshu-v1:THEMATIC:ACTION",
              "category": "THEMATIC",
              "strength": "DESCRIPTIVE",
              "statement": "ACTION is represented in the recorded signals.",
              "relationship_refs": [],
              "context_relevance": null
            }
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I13"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I14"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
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
      "fixture": "I15"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "SAFE_RECOVERY"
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
      "fixture": "I16"
    },
    "expected": {
      "CLAIMS": {
        "status": "EXPECTED",
        "value": {
          "claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ]
        }
      },
      "NARRATION": {
        "status": "EXPECTED",
        "value": {
          "cited_claim_ids": [
            "claim:loshu-v1:THEMATIC:IDENTITY",
            "claim:loshu-v1:THEMATIC:ACTION"
          ],
          "forbids_strengthening": true
        }
      },
      "VALIDATION_OUTPUT": {
        "status": "EXPECTED",
        "value": {
          "outcome": "SAFE_FALLBACK"
        }
      }
    },
    "source_artifacts": [
      7
    ],
    "provenance": "RECOVERED"
  }
] as const satisfies readonly CanonicalVector[];
