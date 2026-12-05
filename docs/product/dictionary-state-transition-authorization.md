# Dictionary state-transition authorization record

**Status: PENDING and blocked by pre-transition checks. This record authorizes no action.**

| Field | Required record |
|---|---|
| Approving authority | Navvin, founder. Record explicit approval, date, scope, immutable candidate and target. |
| Authorized actor | Founder-designated Netlify team deploy operator. Fill in the operator's name and confirm team access before approval. |
| Dictionary | `loshutalk-dictionary-v0.1.0-candidate`, semantic hash `sha256:dd3fd6e95b0a54127dca56a622ae8678889b0b905b0a6bb852571f37b24ebd93`. |
| Editorial basis | [Founder dictionary acceptance](../../knowledge/reviews/production-dictionary-v0.1.0-founder-acceptance.json) and [attestation verification](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47452147862/artifacts/15903620168). |
| Action for approval | Deliberate runtime manifest transition from TEST_ONLY to REVIEWED for that dictionary only. Recompute and record the identical semantic hash before and after. Keep the repository evidence copy TEST_ONLY. An environment update alone cannot authorize or perform promotion. |
| Target | First verify the intended team-protected Netlify target. Current staging project `loshutalk-staging`, project ID `60b7e4e9-848a-41be-b208-40f534f2b16f`. Record exact target, checkout, ledger hash, build settings, access and operator. |
| Pre-transition gates | Audits C–J passed under the locked requirements and applicable beta release checks closed. Verify the target is team-protected, the intended release inputs and rollback are captured, and the target release path rejects the exact TEST_ONLY dictionary with 503 and no reading. The recorded local harness results are supporting evidence. |
| Protected post-transition verification | Against the explicitly authorized protected target, verify the identical accepted hash and reviewed manifest load and allow an enabled request to return 200 with the intended reading, no-store, and verifiable evidence. Confirm both deferred concerns return 422 without reading content. If 503 persists, the hash is wrong, or smoke checks fail, stop and restore the pre-transition state. |
| Rollback | The named operator restores the TEST_ONLY runtime stream and matching prior environment snapshot, then restores the last smoke-verified protected deploy if needed. Re-check team access and expected 503 with no reading for the TEST_ONLY stream. The observed ready deploy `6b11fa155bc3bb291615f4c0` is a potential reference pending smoke checks and configuration capture. |
| Public deployment | Separate founder decision after protected verification, all release checks, and review of the exact production configuration and rollback evidence. Neither the editorial acceptance nor a protected-target promotion approval authorizes public deployment. |

Record the authorization, execution and result of each transition separately. Until the pre-transition gates pass and Navvin authorizes it, retain TEST_ONLY, the protected target, and the release hold. K006 and K008 remain excluded.
