# Private CV delivery

The About and Contact buttons open the same request form. The server sends the owner a review link that expires after 24 hours. Opening a link displays the details. The owner must confirm the recipient on the review page before the server sends the PDF. A decline closes the request silently. Treat the email links as private, since anyone with a link can make the decision. Check the address carefully. A requester can enter anyone's email.

## Local preview

In the ignored file `.env.local`, set `CV_PREVIEW=1` and `CV_FILE` to the absolute path of your PDF outside this repository. Use quotes around the path if it contains spaces. Run `npm run dev -- --hostname 127.0.0.1`. Open a new request email in `out/cv-outbox/` while the server is running. Approval saves the outgoing text and original attachment in that folder. Restarting the server expires all preview requests. Files stay on disk until removed. Keep this folder private.

Run `node --env-file=.env.local scripts/check-cv.mjs 3000` from the project root on a fresh local server. This test submits dummy requests, verifies the approval and decline paths and compares the test attachment with the original.

## Production

After building, run `node scripts/check-cv-delivery.mjs` from the project root to test the server route with a dummy PDF and simulated provider responses. This also checks that the local inbox is absent from the route's build trace.

1. Connect a private Vercel Blob store and restrict its `BLOB_READ_WRITE_TOKEN` to production. Set `RESEND_API_KEY` and `CV_FROM` on the server for production. Use a verified sending domain and disable click tracking for private review links.
2. Initialise the store once with `node --env-file=.env.local scripts/setup-cv.mjs --upload` using the server-only token and local `CV_FILE`. The script refuses to overwrite a different document. It checks the saved bytes and verifies that anonymous requests fail. Keep secrets and the source PDF out of Git.
3. Check the owner and canonical domain in `app/api/cv/store.ts` before deploying. Approve a request from an address you control and verify receipt. Test decline separately.

The site reads the PDF from `cv/document.pdf` only after approval. The private file `cv/state.json` contains hashed limits and encrypted request details. The key for each request stays in the link sent to the owner. Conditional writes prevent competing decisions. After successful delivery or decline, the server removes the request. Unanswered requests expire after 24 hours and are pruned on the next write. Never replace the state file while requests are pending. The email provider and private mailbox can retain messages longer. Check the recipient before approving because they can keep or forward the document.

If Resend explicitly rejects the sending domain, the site tries the contact form’s testing sender only for mail addressed to the account owner. External recipients always require the verified sender.
