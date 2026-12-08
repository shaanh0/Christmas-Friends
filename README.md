# Christmas Friends — online private reveal

This is a deploy-ready Netlify + Supabase version of the Christmas Friends site.

## What it does
- Responsive Christmas page, snowfall, countdown and original generated bell tones.
- Organiser enters names and a private organiser secret.
- A cryptographically random Sattolo shuffle ensures nobody gets themselves; the assignment uses the shuffled participant at the matching index.
- The server stores only SHA-256 hashes of the reveal tokens.
- Each participant receives a unique link. That link returns only their assigned friend.

## Setup (one time)

1. Create a free project at https://supabase.com.
2. In Supabase, open **SQL Editor**, paste `supabase-schema.sql`, and run it.
3. In Supabase **Project Settings → API**, copy the Project URL and the `service_role` key. Keep the service-role key private.
4. Create a Netlify account at https://www.netlify.com and choose **Add new site → Import an existing project**. Put this folder in a GitHub repository and connect it, or deploy the folder using Netlify's CLI.
5. In Netlify **Site configuration → Environment variables**, add:
   - `SUPABASE_URL` = your Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = your Supabase service_role key
   - `ORGANISER_SECRET` = a long private password you create (at least 32 random characters is recommended)
6. Redeploy the site after adding environment variables.
7. Open the site, enter participant names (one per line) and your organiser secret, then click **Draw & create private links**.
8. Privately send each person only their own link. Do not share the full organiser result list.

## Important privacy notes
- The organiser result screen displays all generated links. Keep it private.
- Anyone who has a participant's unique link can open that participant's assignment. Send links privately.
- A reveal link can be reopened; this is not a one-time link.
- Every new draw creates a new batch. Old links remain valid unless you delete old rows from `christmas_assignments` in Supabase.
- The page does not ask for phone numbers or email addresses.
- Never put the Supabase service-role key in frontend code or share it with participants.

## Local preview
The static page can be previewed locally, but the draw/reveal functions require Netlify Functions and the environment variables above. For a full local test, install dependencies and use `npx netlify dev`.
