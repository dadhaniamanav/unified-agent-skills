# Quality Assurance field guide

## Evidence matrix
Case fields: ID, criterion ID, risk, preconditions, synthetic data, steps, expected, actual, environment, exact commit, status, evidence link, defect ID. Status PASS/FAIL/BLOCKED/NOT_RUN; only actual execution can produce PASS. Use API contract tests plus real integration; do not substitute mocked provider checks for sandbox results. Trace all mandatory acceptance criteria; independent reviewer verifies tests are meaningful, not only coverage counts.
## Pilot example
Test AC-ONB-01 success with contract fixture plus separately approved AWS sandbox; AC-ONB-02 invalid trust sanitized error; AC-ONB-03 read-only capability and server mutation deny; AC-ONB-04 second tenant denied by direct API; AC-ONB-05 simultaneous registration and timeout recovery; AC-ONB-06 audit scope and no secrets. Run on disposable environment and retain sanitized logs. UAT tests actual operator usability, not duplicate technical assertions.
## Review checklist
Revision and environment exact, expected results grounded in source, negative coverage, test data safe, defects disposition approved, actual outputs linked, independent QA and business acceptance separate.

## Specialty template
Use `templates/test-cases.csv` relative to the plugin root when the corresponding output is required.
