# Freelance Studio — Portfolio

Original dark-blue responsive developer portfolio and private profile editor built with React, Vite, Firebase Auth and Cloud Firestore.

## Run locally
1. Use Node.js 22.12+ (or Node 24). Extract the ZIP and open the project in VS Code.
2. Run `npm install` and `npm run dev`. The homepage can show a clearly labelled sample portfolio even before Firebase is configured.
3. In Firebase Console, create or open your Firebase project, register a web app and create Firestore. Enable Email/Password authentication and create your developer account.
4. Copy .env.example to .env and insert your web app configuration. Restart Vite after editing the environment file. Do not use service account credentials.
5. Publish the included firestore.rules in the Firebase Console. If you already have other collections/rules, merge these functions and match blocks instead of removing unrelated rules. The new rules are required before saving the new fields.
6. Click Developer login, sign in and fill in your details. Existing businessProfiles documents from the first project are supported.
7. Use Save draft to save privately. Check the publication consent box and click Publish portfolio to write the public copy.
8. Copy the public link from the profile editor. Set VITE_PORTFOLIO_UID in .env to your Firebase Auth UID if you want your published profile at the root URL by default. A ?portfolio=UID link also works.
9. To deploy, run `npm run build` and host dist/ on a static host. Use your deployment domain for the share URL.

## Content
The hero uses a custom coding illustration until you enter your own HTTPS portrait image URL. Use an image that you own or have permission to use. Hosted image URLs may expose visitors' IP addresses to the image host; use a trusted host. No photo or invented client reviews are included. The example project cards are labelled as examples, and published testimonials only appear when you add actual feedback.

Enter each service or technology on its own line.
Projects: title | description
Testimonials: client name | genuine feedback
FAQs: question | answer

## Data and publication
- businessProfiles/{uid}: private draft, owner read/write only. Phone number and target clients are private.
- publicProfiles/{uid}: publicly readable individual documents, owner write/delete only. Public fields include business email and optional location/image plus the professional content. There is no account listing permission.
- Publish writes both records atomically. A draft edit does not change the public portfolio until published again. Unpublish removes the public document, not the private profile. Public information may have been copied or cached elsewhere.
- Public contact action opens the visitor's email app. No inquiry form or booking integration is included.

## Commands
npm install
npm run dev
npm run build
