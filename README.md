# Deep Dive Australia

A diving portfolio website with an interactive reef, a globe, marine life, gear, a trip planner and a dive journal. Trips, team profiles and reviews are fictional. Artwork includes AI-generated images. This is a demonstration site.

## What to upload

- **docs/** is the complete, prebuilt GitHub Pages demo. Keep its files together, including the fonts and nested image folders.
- **source/** contains the editable React app, server, database migrations, tests, images, font licences and build scripts. The source folder is optional for the running Pages demo. Adding it to a public repository makes your code and original assets public too.

## Publish with GitHub Pages

1. Extract the ZIP. Open the folder that contains this file alongside docs and source.
2. Go to [New repository](https://github.com/new). Name it deep-dive-australia. Choose Public for GitHub Free, leave the initial README off and click Create repository.
3. Click **uploading an existing file**. Drag the entire **docs** folder and this **README.md** from File Explorer into the upload area. Commit to main. Keep the folder structure intact.
4. To share the source, choose **Add file → Upload files**. Drag **source** and commit it separately to main. Use Git or GitHub Desktop to include hidden files if your browser skips them.
5. Confirm that the file **docs/index.html** exists directly under docs. Go to **Settings → Pages → Build and deployment**. Select **Deploy from a branch**, **main**, **/docs**, then **Save**.
6. Wait for the deployment to finish, then click **Visit site**. The address generally follows https://YOUR-USERNAME.github.io/deep-dive-australia/. For a custom account or organisation domain, use the address shown by GitHub.

If an image is missing, check that docs/ contains the nested asset directories, that the names match exactly including capitals, and that the latest Pages deployment succeeded. Test through a web server. Double-clicking index.html in File Explorer can block JavaScript modules.

## How the two versions differ

GitHub Pages hosts static files. Demo bookings last in the current tab. The contact and newsletter forms simulate submissions, and the assistant uses preset responses. This version has no server database, admin login or live payments. Use fictional details. Conditions require an internet connection for Open-Meteo.

For the server-backed version, see [source/README.md](source/README.md). It needs a separate server with storage. No private database records, secrets or installed dependencies are included. Keep credentials out of Git.

## Update the Pages version

Install Node.js 24, open a terminal inside **source**, then run these commands.

```sh
npm ci
node build-pages.mjs
```

The second command generates the sibling **docs** folder. Commit the updated docs files to main for Pages to pick up your changes. The static build adapts app routes, asset paths and server calls. If you change those parts of the app, check build-pages.mjs and pages-api.js as well.
