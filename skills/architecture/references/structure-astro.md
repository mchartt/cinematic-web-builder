# Reference structure: Astro

Astro builds fast static pages; JavaScript reaches the browser only in components that ask for it
("islands"). Create with `npm create astro@latest` (check the current command in the official docs),
TypeScript "strict".

## Folders and responsibilities

```
site/
├── astro.config.mjs              general settings (site URL, integrations, i18n)
├── public/                       files copied as-is: favicon, robots.txt, _headers, film/ (frames)
└── src/
    ├── site.config.ts            ONE site configuration: name, contacts, social, chosen providers
    ├── content.config.ts         content schemas (what each data file must contain)
    ├── content/                  CONTENT: edited without touching code
    │   ├── pages/home.json       home sections in order, with their texts
    │   ├── services/*.md         one file per service / class / product / project
    │   └── settings/hours.json   hours, address, phone (one place)
    ├── styles/
    │   ├── tokens.css            design tokens: colours, fonts, spacing (from design)
    │   └── base.css              base rules, themed browser surfaces
    ├── layouts/
    │   └── BaseLayout.astro      skeleton of every page: <head>, header, footer (Template Method)
    ├── components/               small reusable blocks: Button, Card, Image, Lightbox
    ├── sections/                 page sections: Hero, Services, Testimonials, Contact…
    │   └── registry.ts           section type -> component (Factory Method)
    ├── pages/                    one page per file; [slug].astro for pages generated from content
    ├── services/                 the outside world, always behind our interface
    │   ├── index.ts              Facade: submitContactRequest, startCheckout, trackEvent
    │   ├── forms/                form-provider.ts (interface) + *-adapter.ts (Adapter)
    │   ├── payments/             payment-provider.ts + stripe-adapter.ts …
    │   └── analytics/            analytics-provider.ts + consent-proxy.ts (Proxy) + *-adapter.ts
    ├── scripts/                  browser JavaScript: motion/, scroll-film/ (engine copied), cinematic kit
    └── lib/                      reusable pure functions: build-page-meta.ts (Builder), format-price.ts
```

## Section registry (Composite + Factory Method)

```ts
// src/sections/registry.ts
// Factory Method pattern: the page asks for "the section of type X" and the registry returns the
// component. New section type = new component + one line here.
import Hero from './Hero.astro';
import Services from './Services.astro';
import Testimonials from './Testimonials.astro';
import Contact from './Contact.astro';

export const SECTION_COMPONENTS = {
  hero: Hero,
  services: Services,
  testimonials: Testimonials,
  contact: Contact,
} as const;

export type SectionType = keyof typeof SECTION_COMPONENTS;
```

```astro
---
// src/pages/index.astro: the home is a list of sections described in content (Composite).
import BaseLayout from '../layouts/BaseLayout.astro';
import { SECTION_COMPONENTS } from '../sections/registry';
import { getEntry } from 'astro:content';
const homePage = await getEntry('pages', 'home');
---
<BaseLayout title={homePage.data.title} description={homePage.data.description}>
  {homePage.data.sections.map((section) => {
    const SectionComponent = SECTION_COMPONENTS[section.type];
    return <SectionComponent {...section} />;
  })}
</BaseLayout>
```

## A service behind an adapter (Adapter + Facade)

```ts
// src/services/forms/form-provider.ts: what we need from ANY form service.
export interface ContactRequest { name: string; email: string; message: string; }
export interface FormProvider { submit(request: ContactRequest): Promise<{ ok: boolean; errorMessage?: string }>; }
```

```ts
// src/services/forms/web3forms-adapter.ts: translates our interface into the provider's.
import type { FormProvider, ContactRequest } from './form-provider';
export function createWeb3FormsAdapter(accessKey: string): FormProvider {
  return {
    async submit(request: ContactRequest) {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_key: accessKey, ...request }),
      });
      return response.ok ? { ok: true } : { ok: false, errorMessage: 'Sending failed, try again or call us.' };
    },
  };
}
```

```ts
// src/services/index.ts: Facade. Components use only these functions.
import { siteConfig } from '../site.config';
import { createWeb3FormsAdapter } from './forms/web3forms-adapter';
const formProvider = createWeb3FormsAdapter(siteConfig.forms.publicAccessKey);
export const submitContactRequest = formProvider.submit;
```

(Always check the chosen provider's documentation for the current endpoint and fields: the example shows
the shape, not the documentation. Only publishable keys may be in client code.)

## Content schemas

```ts
// src/content.config.ts: every content type has a schema; a typo stops the build with a clear
// message instead of breaking the page online.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({ title: z.string(), priceFrom: z.number().nonnegative().optional(), order: z.number().int() }),
});
export const collections = { services };
```

(Astro's content APIs changed between versions: follow the docs of the installed version.)

## Project conventions

- Components `PascalCase.astro`; one folder per section if it has sub-components.
- No site copy inside components: it comes from props or content.
- Interactive islands declared with `client:visible` or `client:idle`, never `client:load` unless needed at once.
- Page scripts in `src/scripts/`, imported by the component that uses them.
- `set:html` only with sanitised content (DOMPurify) — see `secure-site`.
- Security headers in `public/_headers` (Netlify, Cloudflare) or the host config.
