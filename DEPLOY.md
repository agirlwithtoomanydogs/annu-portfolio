# Putting the new portfolio live

Your new site replaces the old one at the **same address**:
**https://agirlwithtoomanydogs.github.io/annu-portfolio/**

Nothing has been pushed yet. Everything below is done by you, in about 20 minutes, and it is
fully reversible (see "If something goes wrong" at the end).

---

## What you need

- Your GitHub login (the account **agirlwithtoomanydogs**).
- **GitHub Desktop**, a free app that does the uploading for you, with buttons instead of commands.
  Download it from https://desktop.github.com and sign in with your GitHub account.

---

## Step 1: Keep a copy of the old site (2 minutes)

So you can always get it back.

1. Go to **https://github.com/agirlwithtoomanydogs/annu-portfolio**.
2. Click the branch button (it says **main**), type `old-site`, and click
   **Create branch: old-site from main**.

That's it. The old site is now saved on a branch called `old-site`.

---

## Step 2: Point this project at your existing GitHub repository (3 minutes)

1. Open **GitHub Desktop**.
2. Menu **File → Add Local Repository…** and choose this folder:
   `Documents/annu-portfolio-v2`.
3. Menu **Repository → Repository Settings… → Remote**. In "Primary remote repository (origin)",
   paste:
   `https://github.com/agirlwithtoomanydogs/annu-portfolio.git`
   and click **Save**.

---

## Step 3: Tell GitHub to build the site automatically (2 minutes)

This project includes a small instruction file (`.github/workflows/deploy.yml`) that builds and
publishes the site every time you upload changes. Switch it on:

1. Go to **https://github.com/agirlwithtoomanydogs/annu-portfolio/settings/pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.

(If it already says GitHub Actions, leave it.)

---

## Step 4: Upload the new site (2 minutes)

1. In GitHub Desktop, make sure the current branch is **main**.
2. Click **Push origin**. If it says the histories are different, choose **Force push** (this is
   expected: the new site replaces the old one, and your old site is safe on `old-site` from
   Step 1).

---

## Step 5: Watch it publish (3 to 5 minutes)

1. Go to **https://github.com/agirlwithtoomanydogs/annu-portfolio/actions**.
2. You will see **Deploy to GitHub Pages** running. Wait for the green tick.
3. Open **https://agirlwithtoomanydogs.github.io/annu-portfolio/** and refresh.
   (If you still see the old site, wait a minute and hard-refresh: Cmd+Shift+R on Mac.)

---

## Step 6: Quick check (5 minutes)

- [ ] The cover shows your name and the mauve verbs.
- [ ] Each of the four case-file folders opens its page.
- [ ] The **Say hello** button and email copy work.
- [ ] Open the site on your phone.
- [ ] Paste the link into a LinkedIn or WhatsApp message (don't send): the preview card shows
      your name and line. LinkedIn caches previews; if it shows the old one, use
      https://www.linkedin.com/post-inspector/ to refresh it.

---

## Making changes later

Edit with Claude in this folder as before. When you're happy, in GitHub Desktop write a short
summary, click **Commit to main**, then **Push origin**. The site updates itself in a few
minutes.

---

## If something goes wrong

**Put the old site back** (takes 2 minutes):

1. Go to **https://github.com/agirlwithtoomanydogs/annu-portfolio/settings/pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Pick the branch **old-site** and folder **/ (root)**, then click **Save**.
4. Wait a few minutes; the old site is back at the same address.

**The build failed (red cross in Actions):** open the failed run, copy the error text, and
paste it to Claude in this project.

---

## Good to know

- **Address stays the same.** The site is set up for `/annu-portfolio/` exactly; don't rename
  the repository.
- **Confidential decks are never uploaded readable.** They are drawn as blurred placeholders in
  code. If you later add real deck images, put them in `raw-assets/confidential`. That folder is
  never uploaded, and only blurred versions are used on the site.
- **Search engines:** a sitemap is included at `/annu-portfolio/sitemap-index.xml`. Optionally,
  add the site in Google Search Console (https://search.google.com/search-console) and submit
  that sitemap.
