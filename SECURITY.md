# Security and privacy

Keep sensitive reports private. Use GitHub private vulnerability reporting if enabled. Otherwise contact the project maintainer privately through an existing verified channel. Do not open a public issue with private information. Include the affected feature, version and observed impact. Remove tokens, account identifiers and client material from evidence.

## Data boundaries

- Storyboard Studio builds text in the browser. Clipboard copies and downloaded files may remain on your device after the page closes.
- GOVIND chat is separate. Signed-in messages and replies may be saved, and prior messages are sent to the AI gateway with new requests. Use fictional data for demos.
- Never put private credentials in browser code, sample prompts, tests or commits. Ignore rules do not protect files Git already tracks.
- If a private credential is exposed, revoke or rotate it with the provider, check access logs and notify the maintainer privately. Removing a file alone does not invalidate credentials.
