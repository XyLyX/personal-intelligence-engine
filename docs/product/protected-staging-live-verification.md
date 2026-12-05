# Protected staging verification — 5 December 2026

| Check | Evidence |
| --- | --- |
| Current preview | Netlify deploy `6b14493e551e10366e9faf3a`, commit `89d2630bea1b597878ad39018f11408438c92400`, ready, context deploy-preview, Node 22 reading function. Team login applies to all contexts. |
| Runtime mode | Read back project setting `LOSHUTALK_READING_MODE=protected-release`. The accepted stream remains TEST_ONLY. |
| Signed-in enabled concern | Synthetic Relationships submission on the current preview displayed “Released readings are unavailable” and produced no reading. Function observability showed HTTP 503. |
| Rollback candidate | Immutable deploy `6b11fa155bc3bb291615f4c0`, checkout `ddffd8846b99be8d8b1dc02e103f77ef0356284d`, ready. Visiting its immutable hostname passed through the Netlify team-protection gate. After authentication, the known prototype rendered a synthetic Relationships reading and function observability showed HTTP 200. |
| Signed-out POST on current preview | Passed. An anonymous POST against the immutable preview URL returned HTTP 401 in [GitHub Actions run 47548801258](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47548801258). |
| Signed-in deferred concern | Pending. The preview UI excludes deferred concerns and does not submit one. CI verified 422 with the bundled inputs. |
| Restoration rehearsal | Pending. No project alias or deploy was switched. The older deploy is a prototype recovery candidate and needs matching historical configuration, a named operator, and a separate verifier before a restoration rehearsal. |

The dictionary remains TEST_ONLY. This evidence does not authorize promotion or deployment to a public target.
