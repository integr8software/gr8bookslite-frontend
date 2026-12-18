# Import history for Books uploaders

The shared `ModuleImportHistory` panel and `useModuleImportAudit` hook are used by Books modules with an import uploader. Each hook remembers the source filename after parsing and records an event after save callbacks acknowledge rows, including partial failures. The panel refreshes when the matching module event is recorded and displays the server-resolved uploader, date and time, counts, and accepted row labels.

Keep each uploader's existing validation and save flow. Record the count of acknowledged rows, not the number of preview rows. For modules that import into a draft, identify that behavior in module documentation. Responsibility Center continues to use its dedicated ID-verified upload endpoint and panel.
