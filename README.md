<p align="center"><a href="https://nantapat-phu.github.io/dst-desk/"><img src=".github/images/banner.webp" alt="DST Desk: Year 2, Semester 2. All eight courses on one desk." width="100%"></a></p>

<h3 align="center"><a href="https://nantapat-phu.github.io/dst-desk/">Open DST Desk</a></h3>

<p align="center">Chapter summaries, quizzes and notes for DST Year 2, Semester 2, all in one place.<br>Read and practise right away. No account, and nothing about you is stored.</p>

## Courses

<p align="center">
<a href="https://nantapat-phu.github.io/dst-desk/ml/"><img src=".github/images/ml.webp" alt="Machine Learning" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/ml-lab/"><img src=".github/images/ml-lab.webp" alt="Machine Learning Lab" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/iot/"><img src=".github/images/iot.webp" alt="Internet of Things" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/iot-lab/"><img src=".github/images/iot-lab.webp" alt="Internet of Things Lab" width="24%"></a>
<br>
<a href="https://nantapat-phu.github.io/dst-desk/security/"><img src=".github/images/security.webp" alt="Computer Security" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/security-lab/"><img src=".github/images/security-lab.webp" alt="Security Lab" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/mobile/"><img src=".github/images/mobile.webp" alt="Mobile App Development" width="24%"></a>
<a href="https://nantapat-phu.github.io/dst-desk/industry/"><img src=".github/images/industry.webp" alt="Industry Problems 2" width="24%"></a>
</p>

## What you can do

<table>
<tr>
<td width="50%" valign="top"><img src=".github/images/summary.webp" alt="A chapter summary with its contents on the side"><br><b>Read a chapter</b><br>Each summary has its contents, the key point of every topic and the lab that goes with it.</td>
<td width="50%" valign="top"><img src=".github/images/result.webp" alt="A quiz result, analysed by topic"><br><b>Test yourself before and after</b><br>See answers one by one or all at the end, find out which topics you missed and jump back to them.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src=".github/images/exam.webp" alt="A practice exam with a stopwatch"><br><b>Practise against the clock</b><br>Random questions from the courses you pick, with your own time limit and number of questions.</td>
<td width="50%" valign="top"><img src=".github/images/search.webp" alt="The search panel with results for risk"><br><b>Search everything</b><br>Works in Thai and English. Press <kbd>/</kbd> on any page to open it.</td>
</tr>
</table>

The screenshots show sample content. The real chapters are being added. The site is in English, with explanations and questions in Thai.

## Add a chapter

Create `src/content/chapters/<course>/<number>.md`, for example `security/01.md`. The chapter then shows up on the site by itself.

```md
---
title: Security Basics
draft: true
pretest:
  - q: What does CIA stand for?
    options: ["Control, Identity, Access", "Confidentiality, Integrity, Availability"]
    answer: B
    why: These are the three things information security protects.
    topic: What security protects
---

## What security protects

> The key point of this topic.

The rest of the topic.
```

- `topic` must match a `##` heading in the same file. It links a missed question back to that topic.
- `posttest` works the same way as `pretest`.
- A question that needs a picture takes `picture:` with the name of a drawing in `src/lib/question-pictures.ts`. An unknown name stops the build.
- `outline` in `src/data/courses.ts` lists the chapter titles of a course. A title without a published file shows as not written yet.
- Chapters with `draft: true` only show on your own computer. Remove the line to publish.
- Blog posts go in `src/content/blog/` and need a `title`, `course`, `date` and `description`.

## Run it on your computer

You need Node.js 22.23.4 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:4321/dst-desk/

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site locally, drafts included |
| `npm test` | Tests scoring, question shuffling and search |
| `npm run build` | Checks every file and builds the site |

Every push to `main` updates the live site through GitHub Pages.

## Built with

[Astro](https://astro.build), [TypeScript](https://www.typescriptlang.org) and [React](https://react.dev)
