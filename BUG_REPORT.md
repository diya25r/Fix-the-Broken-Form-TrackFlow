# BUG REPORT

## Bug #1 — Empty Submission
- Symptom: The form submitted even when required fields were blank.
- Root cause: `validate()` returned an errors object but the submission code did not prevent API calls when that object was non-empty. The form did not gate submission on validation.

## Bug #2 — Double Submission
- Symptom: The Submit button stayed clickable while the request was in flight, allowing repeated clicks and duplicate reports.
- Root cause: There was no `loading` state wired into the submit lifecycle and the button was never disabled during async submission.

## Bug #3 — Form Not Cleared
- Symptom: After a successful submission, the input fields remained populated.
- Root cause: The success path did not reset the form state to the empty initial values after the API call succeeded.

## Bug #4 — Silent Server Error
- Symptom: A server conflict error from titles containing "login" did not surface to the user.
- Root cause: The catch block swallowed errors instead of routing them into visible state. Server-side error details were not mapped to field or banner state.

## Bug #5 — No Field Messages
- Symptom: Validation failures did not show a message next to the specific invalid input.
- Root cause: The `errors` state was not wired into the JSX for per-field message rendering and input styling.

## Bug #6 — Invalid Steps Count
- Symptom: `0` and negative step counts were allowed and not rejected.
- Root cause: Validation logic did not require the steps count to be a positive integer, only checking for negative values in a way that still allowed invalid or empty values.

## Fix Summary
- Implemented a proper `validate()` function that returns structured field errors.
- Stopped submission when validation fails and displayed field-level error messages.
- Added `loading` state and disabled the submit button while the request is in progress.
- Reset the form on successful submissions.
- Routed server-side errors to field-level or banner state.
- Enforced positive step count validation for required steps.
