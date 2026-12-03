# Glossary in plain words

Ready explanations for the first time a term appears. After explaining it, add it to "Terms already
explained" in `docs/state.md`. Answer in the person's language.

| Term | One or two sentences |
|---|---|
| **Static site** | A site made of pages prepared once and sent identical to everyone. Fast, cheap, secure. |
| **Dynamic site** | A site that prepares each page on request, different per user (e.g. a personal area after login). Needs a server always on. |
| **Framework** | A ready-made structure that organises code and does the boring parts for us. Astro and Next.js are frameworks. |
| **Component** | A reusable piece of page, like a building block: the menu, a product card. Written once, used everywhere. |
| **Design tokens** | The brand's values written in one file: colours, fonts, spacing, corner radii. Change a token and the whole site changes. |
| **Design system** | Tokens and components plus the rules to use them: the site's style manual. |
| **Wireframe** | A black-and-white sketch of a page: where things go, without final colours or images. |
| **Mockup** | A faithful picture of the page, with colours and images, before writing code. |
| **Asset** | Any file the site uses that is not code: logo, photos, video, icons, fonts. |
| **Repository (repo)** | A project archive that remembers every version of every file. GitHub hosts them online. |
| **Commit** | A "snapshot" of the project at a moment, with a sentence saying what changed. |
| **Push** | Sending commits from the computer (or workspace) to GitHub. |
| **Deploy** | Putting a version of the site online. |
| **Hosting** | The service that keeps the site on the internet and delivers it to visitors. |
| **Domain** | The site's address, like strongym.com. Rented year by year. |
| **DNS** | The internet's address book that turns the domain into the address of the computer hosting the site. |
| **Bandwidth** | The amount of data sent to visitors. Each visit "uses" the page's weight. |
| **Build** | The step where the framework turns source code into the final pages ready for hosting. |
| **API key** | A password that lets a program use a paid service in your name. Keep it secret like a bank password. |
| **Environment variable / .env file** | Where API keys live outside the code, so they never reach GitHub. |
| **MCP / connector** | A link that lets Claude use an app (Figma, Canva, Drive, Vercel) on your behalf. |
| **CMS** | An admin panel to edit site texts without touching code (like WordPress's). |
| **SEO** | Everything that helps the site be found on search engines: titles, descriptions, speed, structure. |
| **Accessibility** | Making the site usable by everyone, including people who see poorly, use only the keyboard or a screen reader. |
| **Responsive** | A site that adapts to the screen: computer, tablet, phone. |
| **Lighthouse** | Google's tool that scores a page's speed, accessibility and SEO. |
| **Core Web Vitals** | Three Google measures of real visitors' experience: loading (LCP), responsiveness (INP), stability (CLS). |
| **Security headers / CSP** | Instructions the server sends with each page telling the browser what is allowed (e.g. which scripts may run). They block whole families of attacks. |
| **Row Level Security (RLS)** | A database rule that decides, row by row, who may read or change data. |
| **Image-to-video** | An AI that takes an image (and optionally the final one) and invents the motion in between. |
| **Keyframe** | A still image marking a key point of the film: the start or end of a clip. |
| **SSIM** | A number from 0 to 1 measuring how structurally similar two images are. 1 means identical. |
| **Canvas** | A "blackboard" inside the page on which code draws images, frame by frame. |
| **Scroll-film / scrollytelling** | A story that advances as you scroll the page. |
| **Design pattern** | A proven solution to a recurring design problem, with a shared name. See `design-patterns.md`. |
| **Adapter** | A pattern: a "plug adapter" between our code and an external service, so changing service does not break the site. |
| **Recipe** | In this plugin: how a site was built (questions, choices, design, assets, structure), saved on GitHub to make a similar one. |
| **Cookie banner** | The notice asking for consent before using non-essential cookies (e.g. third-party analytics). Required by EU law. |
| **ADR** | Architecture Decision Record: a one-page note of an important technical choice, its alternatives and why. |
