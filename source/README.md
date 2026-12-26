# Deep Dive Australia

An interactive portfolio concept for an Australian dive operator. All trips, availability, guest stories and instructor profiles are examples. No real payments or trips are enabled.

For the prebuilt GitHub Pages version, see the README in the parent directory. The instructions below cover the server-backed app.

## Run locally

Install Node.js 24 LTS. Extract the entire ZIP and open a terminal in the folder containing package.json.

```sh
npm ci
npm run build
npm run dev
```

Open http://127.0.0.1:4187 in a browser. Press Ctrl+C to stop the local server. Rerun the build after changes. The demo uses a local preview.sqlite file, created automatically, and stores records there. It is separate from the private hosted site. Use fictional details only.

For hot reload with Next.js App Router, run `npm run next:dev` after installing dependencies. For a Next.js production build use `npm run next:build` followed by `npx next start` on a Node 24 host with a persistent volume. Set DB_PATH to an absolute persistent SQLite file. Use a single application host. Ephemeral serverless filesystems are unsuitable for the local adapter. The hosted preview uses the same React UI with a dedicated ES module Worker and D1. This project needs a server for the API and is not directly deployable to GitHub Pages.

## Explore

Move the pointer or touch the image to reveal natural reef colours. Hold to widen the beam. Use Light up reef for a brighter view. Sound starts off. The depth scale measures scroll progress only. It is unrelated to actual diving depths.

Try Experiences, then Coral gardens. Select a trip and date, add guests and extras and finish the nine-step demo. The result includes a private booking reference. Copy the confirmation URL before closing the panel. Availability is a rolling 84-day example in Queensland time, with a capacity per destination, experience and departure date.

## Edit and verify

- src/Hero.tsx and src/style.css control the mask, wordmark, navigation, ambient sound and particles.
- src/App.tsx and src/content.css contain the homepage, galleries, detail views and layout. src/Scene.tsx draws the globe, map and original stylised models.
- src/data.js contains the sample catalogue, prices, articles, FAQ and crew. Keep stable array order, image indices and numeric identifiers. Routes are based on the original names.
- src/Forms.tsx manages the calendar, forms, concierge and admin panel.
- src/api.js provides the server logic. local.mjs adapts SQLite and src/worker.js uses a D1 DB binding. Drizzle schema and migration are included. Run npm run db:generate after schema edits. Apply only new migrations to existing databases.
- npm run check verifies TypeScript and npm test uses an in-memory database. npm run build bundles the preview into dist/client and dist/server.
- The optional Next.js entry points are under app. The deployment build uses esbuild, self-hosted fonts and hand-written CSS. The generated bundle is excluded from the source ZIP.

## Optional configuration

Use environment variables on the server. Never commit secret keys or place them in the browser bundle. Use .env.example as a checklist. The local preview inherits the terminal environment. Next.js can also load .env.local.

1. Set ADMIN_KEY to a private random string at least 16 characters long before starting the server. Open /admin and enter it. The hosted Worker also accepts a matching trusted Sites OWNER_ID. The panel stays locked by default. Use the catalogue editor for prices, closed dates, capacities, text, sample profiles, FAQ, journal, gallery captions and contact links. Preserve the existing JSON structure. For price changes use the prices object with a zero-based dive index and whole AUD amounts. Closed dates are YYYY-MM-DD strings. The phone field takes international digits only. The inbox lists the latest 300 records and supports cancelling demos or marking enquiries handled.
2. For Stripe test mode only, configure STRIPE_SECRET with a test secret and STRIPE_WEBHOOK with a signing secret. Route checkout.session.completed and checkout.session.expired to /api/stripe-hook on a reachable HTTPS host. Private hosting can block outside webhooks. Test in a dedicated environment. Test checkout holds a place until payment or an expiration notification. A cancelled test checkout can stay pending until Stripe delivers expiration. Live keys are ignored.
3. OPENAI_API_KEY and optional AI_MODEL enable server-side concierge replies. Otherwise local FAQ matching and calendar lookups are used. With a provider configured, prompts are sent to that provider.
4. RESEND_KEY and FROM enable transactional email. Set INBOX to receive enquiries. Without them messages stay in the database. Newsletter signup and removal manage records only. No campaigns run.
5. Marine and weather lookups use Open-Meteo with attribution. Missing data is reported as unavailable. Check usage terms and data coverage before commercial deployment.

## Media and launch checklist

The original supplied reef image is public/reef.webp. The brand reference informed the custom SVG wave mark. Supporting contact sheet public/ocean.png is AI-generated, including the fictional portraits. The interactive hero uses a photo with live lighting. Source video footage, real certifications, testimonials, reviewed safety demonstrations and final business policies were not supplied. Replace examples before launch. Models are illustrative geometric studies. No recorded music is included. The ambient sound is generated with Web Audio.

Fonts are Manrope, Inter and Space Grotesk, with their licence files in public. Coastlines use world-atlas / Natural Earth via topojson-client. Icons use Lucide. See the dependency lockfile and individual package licences for third-party code.

Before accepting real customers, obtain asset and operator approvals, verify policies and instructors, test external integrations and error handling with credentials, implement production payment reconciliation and operator-specific inventory, add abuse controls and a retention policy, and conduct device, accessibility and performance audits. Keep this demo private until then.

## Earth and marine explorer

The nine locally rendered Three.js specimens use the supplied WebP artwork as UV textures. Body sections, joints, movement and unseen surfaces are modelled estimates based on the single reference view. Drag to rotate, use +/- to zoom, or Home to return to the initial framing. The original images also serve as loading and WebGL fallbacks.

Earth imagery and elevation come from the [three-globe example collection](https://github.com/vasturiano/three-globe/tree/master/example/img) (Blue Marble and Earth topology). The cloud and ocean layers come from the [Three.js planetary textures](https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets). Cloud motion is illustrative. Locations are approximate.
