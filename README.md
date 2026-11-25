# Walqora website — prototype v3

A responsive, single-page HTML/CSS/JavaScript site. No framework or build step is required. Includes a centered WALQORA intro, a drawn underline, a zoom-out handoff into the hero, and a gently animated sculpture.

## Preview locally

1. Extract the ZIP file.
2. Open the folder in VS Code.
3. Start a local server (recommended): `python -m http.server 8000`
4. Open `http://localhost:8000`.

Opening `index.html` directly will display the site, but the contact form needs to be tested from a hosted page or local server.

## Before publishing

### 1. Contact details

Edit `site-config.js` and replace the three placeholder values:

```js
window.WALQORA_CONFIG = {
  email: "YOUR_EMAIL@walqora.com",
  phone: "YOUR_PHONE_NUMBER",
  linkedin: "YOUR_LINKEDIN_PROFILE_URL"
};
```

Use the actual business inbox, phone number (include country code), and LinkedIn profile URL.

### 2. Contact form email delivery

The form is wired to FormSubmit's AJAX endpoint. After putting the real Walqora email in `site-config.js`:

1. Deploy the site or run it from a local web server.
2. Submit one test enquiry using a different email address.
3. FormSubmit will send an activation/confirmation email to the configured Walqora inbox on first use. Open that email and activate the form.
4. Submit another test enquiry and confirm that it arrives in the Walqora inbox. Check Spam/Junk if needed.

The form is not ready to deliver real messages until the email is configured and the first-use activation is completed. FormSubmit documentation: https://formsubmit.co/documentation and https://formsubmit.co/ajax-documentation.

### 3. Project demo videos

Place your recorded videos in `assets/` using these exact names:

- `lead-management-demo.mp4`
- `follow-up-management-demo.mp4`

The project buttons open a video modal and will play those files when they are present. The project dashboard visuals currently shown are illustrative UI previews, not screenshots from a live client system.

### 4. Founder details

The About copy is intentionally short and founder-led. Add a public founder name or a founder photograph only when you decide what should be shown; the current version does not invent either.

## Motion and intro

- The brand intro plays on page load: WALQORA appears in the centre, the underline draws in, then the wordmark scales down and the site is revealed.
- The intro can be skipped with the button at the lower-right corner.
- The hero sculpture has a slow float, subtle tilt and scroll-linked parallax.
- The large WALQORA wordmark in the hero is horizontally centered.
- Scroll reveals and floating tech badges remain enabled.

## Main files

- `index.html` — page structure and content
- `styles.css` — visual design, responsive layouts and animations
- `script.js` — scroll reveals, nav, video modal and form submission
- `site-config.js` — business email, phone and LinkedIn settings
- `assets/` — supplied Walqora mark, sculpture and technology icons

## Image assets

The `assets/` folder contains the original uploaded brand/source images as well as cropped transparent logo marks used in the circular tech badges. To change one later, keep the same filename or update the matching `src` in `index.html`.
