# Private site setup (decision 25)

The private site is the same site as the public one, plus the question
images, picking and the study sheet. It runs on Cloudflare, behind
Cloudflare Access: only the email addresses you list can open it. A person
on the list types their email, gets a 6-digit code by email, and is in. They
need no password and no Cloudflare account.

Cost: Cloudflare's Workers free plan and its Zero Trust free plan (up to 50
people). If the Zero Trust sign-up asks you to choose a plan, choose Free.

What is where:
- The images stay in the private repository `banuakman/nys_math_questions_content`.
  Cloudflare builds from it, so it needs read access to that repository.
- The site code stays in this repository. The build clones it, then runs
  `web/scripts/build-private.sh`, which builds `web/out` with the images.
- `web/cloudflare/wrangler.jsonc` tells Cloudflare to serve `web/out`.

## Steps for the repo owner (about 15 minutes, once)

Do these after the pull request that adds this file is merged: the build
clones main, which must have `web/scripts/build-private.sh`.

1. **Cloudflare account.** Sign up at dash.cloudflare.com (free) if you do
   not have an account.

2. **Turn on Zero Trust.** In the dashboard open **Zero Trust**. Choose a
   team name (any name, such as `question-bank`) and the **Free** plan.
   Then open **Settings > Authentication** and check that **One-time PIN**
   is listed under login methods; add it if it is not.

3. **Make the list of people.** In Zero Trust open **Access > Policies**
   and add a policy:
   - Name: `Invited reviewers`
   - Action: **Allow**
   - Include: **Emails**, then your own email and Cenk's. Add colleagues
     here later, one email each.
   - Save.

4. **Create the Worker from the content repository.** In the dashboard open
   **Workers & Pages > Create > Import a repository** (or "Connect to Git").
   Connect GitHub, allow access to `nys_math_questions_content`, and pick
   it. Then set:
   - Project (Worker) name: `question-bank-private` (it must match
     `web/cloudflare/wrangler.jsonc`)
   - Branch: `main`
   - Build command:
     `git clone --depth 1 https://github.com/banuakman/nys_math_standards.git site && bash site/web/scripts/build-private.sh .`
   - Deploy command:
     `npx wrangler@4 deploy --config site/web/cloudflare/wrangler.jsonc`
   - Root directory: leave empty
   - Build variable: `NODE_VERSION` = `22`

   Save and deploy. The first build takes a few minutes. When it is done,
   the Worker shows its address, ending in `workers.dev`.

5. **Lock it.** Open the Worker, then its **Access** tab (Settings, if the
   tab is not shown), select **Protect this Worker behind Access**, choose
   **All traffic**, select the policy `Invited reviewers`, and **Apply
   Access**. Open the address in a private browser window: you should see
   the Cloudflare sign-in page, not the site. Sign in with your email to
   check that the code arrives.

6. **Rebuild when the site changes (optional, recommended).** The Worker
   rebuilds by itself when the content repository changes. To also rebuild
   when a pull request is merged here: open the Worker's **Settings >
   Builds > Deploy Hooks**, create a hook for branch `main` and copy its
   URL. In GitHub, open this repository's **Settings > Secrets and
   variables > Actions** and add a repository secret named
   `CF_DEPLOY_HOOK_URL` with that URL. The workflow
   `.github/workflows/private-site.yml` then asks Cloudflare to rebuild after
   every merge to main. Without the secret it does nothing.

7. **Send Cenk the address.** Cenk opens it, types their email, and enters
   the code from the email. To invite a colleague, add their email to the
   `Invited reviewers` policy (step 3). To remove someone, delete their
   email there.

## Checks

- Build: `bash web/scripts/build-private.sh <path to the content checkout>`
  builds the private site locally; its build check fails if the images or
  the study sheet are missing, or if the site is indexable.
- The public build (Vercel) never has the images: the same build check
  fails if one is there.

## When the NYSED terms check is done

If the terms allow showing the questions publicly, a new decision replaces
decision 25, the public build gets the images, and this private site can be
deleted (Workers & Pages > the Worker > Settings > Delete). If they do not,
the private site stays as it is.
