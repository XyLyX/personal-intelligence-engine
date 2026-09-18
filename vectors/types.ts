export type NonEmptyReadonlyArray<T> = readonly [T, ...T[]];
export type VectorFamily = "CONFORMANCE" | "BOUNDARY" | "ADVERSARIAL" | "DICTIONARY" | "INTERPRETATION_CONTRACT";
export type VectorLayer = "VALIDATION" | "CALCULATION" | "SIGNALS" | "RELATIONSHIPS" | "CLAIMS" | "NARRATION" | "VALIDATION_OUTPUT";
export type VectorProvenance = "RECOVERED" | "RECOVERED_IN_SUBSTANCE" | "DERIVED" | "UNRESOLVED";
export type InvariantId = string;
export type ExpectedLayer = { readonly status: "EXPECTED"; readonly value: unknown };
export type VectorExpected = Partial<Record<VectorLayer, ExpectedLayer>>;
export type VectorInput = Readonly<Record<string, unknown>>;

export interface CanonicalVector {
  readonly vector_id: string;
  readonly family: VectorFamily;
  readonly name: string;
  readonly rationale: string;
  readonly protects: NonEmptyReadonlyArray<InvariantId>;
  readonly direct_coverage: boolean;
  readonly tests_layers: NonEmptyReadonlyArray<VectorLayer>;
  readonly input: VectorInput;
  readonly expected: VectorExpected;
  readonly source_artifacts: NonEmptyReadonlyArray<1 | 2 | 3 | 4 | 5 | 6 | 7>;
  readonly provenance: VectorProvenance;
  readonly notes?: string;
}
