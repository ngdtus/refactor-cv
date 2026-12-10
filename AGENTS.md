# Repository Guidelines

## Project Structure

This repository is starting from a CV PDF workflow. The root contains `.gitattributes`, which enables automatic LF normalization for text files. The local checkout also contains the untracked `Nguyen-Dinh-Tu-CV.pdf` and an empty `input/` directory. Keep `AGENTS.md` at the root so contributors can find it. If you introduce editable CV source, templates, or supporting assets, document their locations and how they relate to the generated PDF.

## Build and Development

The repository has no configured build, lint, or test commands. Use `git status --short` to check for new or modified files and `git diff --check` to catch whitespace errors in tracked changes. If you introduce a PDF generation tool, document its prerequisites and the exact command to regenerate the CV from a clean checkout.

## Style and Naming

Use Markdown headings and short paragraphs for contributor documentation. Follow the existing hyphenated filename pattern for CV exports, such as `Nguyen-Dinh-Tu-CV.pdf`. Check the files you stage before committing, especially when the workspace contains personal documents or intermediate exports.

## CV Verification

Open any revised PDF and inspect each page for clipped text, unexpected page breaks, and alignment problems. Verify that contact details and links are correct and that text can be selected and copied. Record the checks you performed in the pull request.

## Commits and Pull Requests

The Git history contains only `Initial commit`. Use short, descriptive commit subjects, such as `Update CV experience section`. In a pull request, summarize what changed and why, link a related issue if one exists, and include a cropped screenshot for layout changes when it can be shared without exposing personal information.
