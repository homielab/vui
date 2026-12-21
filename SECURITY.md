# Security policy

## Supported versions

Vietnam UI is still 0.x. Fixes go into the latest release of `@homielab/vui` and of the editor extensions; older versions are not patched.

## Reporting a vulnerability

Please do not open a public issue.

- Use GitHub's private report: **Security → Report a vulnerability** on [github.com/homielab/vui](https://github.com/homielab/vui/security/advisories/new), or
- write to vui@homielab.com.

Say what is affected (a component, a library file such as `vietqr.ts`, a build script, the documentation site, an editor extension), the version, and how to reproduce it. Vietnamese or English.

You will get an answer within 7 days. When the report is confirmed, a fix is released as soon as it is ready and the release notes credit you, unless you prefer otherwise.

## What counts

Vietnam UI is CSS, design tokens, React components and small libraries that run in the user's browser; it has no server and stores nothing. Reports that matter most:

- markup or script injection through a component's props or a library function's input;
- a library function that gives a wrong result where money or identity is involved (`vietqr.ts`, `vnd.ts`, `vn-id.ts`);
- a dependency or a build step that could alter what is published to npm or to the extension marketplaces;
- anything on vui.homielab.com that sends a visitor's data somewhere. The tool pages are meant to keep everything in the browser.

A missing security header on the documentation site or a vulnerability in a development-only dependency is welcome as an ordinary issue.
