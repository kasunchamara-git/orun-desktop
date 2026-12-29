# Publish the desktop game

The playable site is **public**. The root package contains the development server, checks and deployment configuration. The ZIP is for development and backup. Publish the extracted site files. No backend, database, API key or environment variable is required to serve the game.

## 1 · Verify locally

In Antigravity, open **OrunDesktop** and open Command Prompt in the terminal.

```bat
node --version
npm run build
npm test
npm start
```

Open [the local game](http://127.0.0.1:5173/). Check the opening scene, a fight and the settings. Stop the server with **Ctrl+C**. If you use another port keep the displayed URL for future sessions. Browser saves are scoped to a particular origin.

## 2 · Create the repository

Install Git if it is missing. Restart the terminal after installation.

```bat
git --version
winget install --id Git.Git -e
```

At [GitHub](https://github.com/new) create a new empty repository called **orun-desktop**. Leave the README, license and ignore-file options unchecked. A private repository can keep the optional source materials private. Players can download anything served from the public folder.

Use the following commands for a new repository. The prompts ask for your own values. Use the email you want associated with this commit, such as your GitHub private commit address. The repository URL is the HTTPS clone address copied from GitHub.

```bat
git init -b main
set /p AUTHOR=Enter your Git author name and press Enter:
set /p MAIL=Enter your Git commit email and press Enter:
git config user.name "%AUTHOR%"
git config user.email "%MAIL%"
git add .gitignore .gitattributes public tools checks package.json vercel.json README.md PUBLISH.md ASSETS.md CHECKS.md PlayWeb.cmd Story Preview References Workshop
git status
git commit -m "Release Orun desktop web 0.5"
set /p REPO=Paste your empty GitHub repository HTTPS URL and press Enter:
git remote add origin "%REPO%"
git push -u origin main
```

Complete the GitHub sign-in opened by Git. Keep a separate backup of the ZIP. If an existing project is already linked to GitHub, inspect `git remote -v` and use a new branch or your existing update workflow. Do not force-push over existing history.

## 3 · Recommended option for this build

Use [Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/git-integration/). The deployed game is static. The largest shipped asset is the terrain at about 17.9 MiB, below the published 25 MiB single-file limit. Check [plan limits](https://developers.cloudflare.com/pages/platform/limits/) before adding larger models or textures.

1. Open the [Cloudflare dashboard](https://dash.cloudflare.com/), choose **Workers & Pages**, and start a Pages project with Git integration.
2. Connect GitHub. Authorize the selected repository and choose the **main** branch.
3. Use no framework preset, keep the repository root as the root directory, leave the build command empty and set **Build output directory** to **public**. If you want the platform to run the same validation, use **npm run build** with Node 24.
4. Deploy. Open the generated HTTPS URL in a desktop browser. Check that pointer lock works, that the first scene advances and that developer tools show successful requests for assets/manifest.json and assets/world/orun.dat.

## 4 · Vercel option

Open [Vercel Import](https://vercel.com/new), connect the same GitHub repository and select its root. Choose **Other** as the framework if prompted. The included vercel.json selects **npm run build** and the **public** output directory. Select Node 24 if the project asks for a runtime. Use **Deploy** and test the generated HTTPS URL. Review the current [Hobby plan conditions](https://vercel.com/docs/plans/hobby) and [build configuration](https://vercel.com/docs/project-configuration/vercel-json) before public launch.

Use one host for the main release. Every new public URL has its own browser saves. The game transfers a substantial initial download, so watch actual plan usage and player load times. A free tier can have bandwidth, build or usage restrictions. The game does not automatically buy a plan or publish itself.

## 5 · Update an existing deployment

```bat
npm run build
npm test
git add public tools checks package.json vercel.json
git status
git commit -m "Update the desktop game"
git push
```

A connected Git deployment can publish the updated branch. Visit the deployment dashboard to check the logs. A blank page often indicates the wrong output directory, an incomplete upload, incorrect filename case or disabled WebGL2. Keep all local paths under public unchanged when migrating a build.
