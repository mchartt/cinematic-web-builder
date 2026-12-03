# Profile: personal portfolio

Professionals and creatives (designers, developers, architects, illustrators, consultants) showing
their work to **win commissions or a job**. The visitor (client, recruiter) has little time: they must
understand in seconds who you are, what you do best and how to contact you.

## Typical sitemap
- **Home**: who you are and what you do in one sentence + 3–6 best projects (not all) + contact.
- **Project (case study)**: problem, your role, process, measurable result, images. One good case study
  beats ten thumbnails.
- **About**: path, skills, real photo, downloadable CV (PDF).
- **Contact**: email, LinkedIn, availability.

## Features
| Feature | Priority | Notes |
|---|---|---|
| Projects as data files | Must | a new project = a new file |
| Case studies readable on phones | Must | |
| Downloadable CV | Should | |
| Category filters | Could | only with many projects |
| Blog | Could | only if you will really write |

## Architecture
Projects are a **content collection** (Astro content collections): each project a Markdown file with
data (title, year, role, cover, results). The project page is one template (Template Method) for all.

## Duties
Rights to images of client work (NDAs); privacy notice if there is a form; VAT number in footer if
self-employed.

## Typical mistakes
Too many mediocre projects; no concrete results; heavy animations hiding the work; contact hard to find;
a template look that says nothing about the person (competitor swap test).

## Questions
1. What kind of commission or job do you want from this site, and from whom?
2. Which 3–6 projects are you proudest of? Can you show them all (confidentiality)?
3. Do you have measurable results or a client quote for each?
4. Contact by email, LinkedIn or form?
