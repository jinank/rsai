# AutoReels AI

Local development preview by Rethinksoft. Run from this directory with Node 22.17+, npm and FFmpeg plus ffprobe on PATH. Use a build with libx264, AAC and flite voices slt and rms. Windows development used FFmpeg 8.1.1.

Run `npm ci` once, then `npm run dev` to start the application and worker together. Open http://127.0.0.1:3000. Create a workspace and choose a short English story title. Edit each scene to fit ten seconds. Long words or numbers may be clipped. Each space gets ten local credits. A worker must be running for progress to advance.

The schema initializes automatically. The private .local directory contains account data and videos. The public sample and original illustrated backgrounds can be rebuilt with `npx tsx sample.ts`. Speech uses [FFmpeg flite](https://ffmpeg.org/ffmpeg-filters.html#flite). Local scripts use a fixed fictional outline. No credentials or paid services are needed.

Run `npm test`, `npm run check` and `npm run build`. For browser testing start `npx next start -H 127.0.0.1 -p 3101` and `npx tsx worker.ts` in separate terminals, then `npm run e2e` with Chrome installed. This creates local test accounts and private output. Use a disposable working copy for tests.

The preview assumes private loopback HTTP. Do not expose to the internet. See docs/SECURITY.md and TASKS.md before staging.

