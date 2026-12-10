# 003: The parts drawings ship with the app

Date: 2026-12-10. Status: accepted by the owner. Replaces the "Drawings" row of [001](001-gt650-demo-slice.md).

## Decision
The drawings in `apps/web/private/diagrams/` are committed to git and shown on deployed builds, as they are in local development.

**Reason (owner):** Royal Enfield publishes these drawings publicly.

**Risk accepted:** being publicly available is not a licence to republish. Legal advice on redraw vs licence is still open.

## Taking them down
Set `NEXT_PUBLIC_DRAWINGS=off` in the Vercel project and redeploy. The site then shows parts tables only. This does not remove the files from git.

## Not covered
The parts book PDFs stay out of the repo. The repo stays private.
