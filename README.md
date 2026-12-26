# SOS Healthcard

**Safety on screen.** A patient-facing SMART on FHIR app that puts a person's allergies, medications, conditions and emergency contact on one screen, ready to show a paramedic. It runs as static files on GitHub Pages against the SMART Health IT R4 sandbox, which holds made-up patients only.

- **App:** https://sumaselvam5.github.io/Smart-App/
- **Repository:** https://github.com/sumaselvam5/Smart-App

## Launch instructions

| Item | Value |
| --- | --- |
| First URL to open | https://sumaselvam5.github.io/Smart-App/ |
| Sandbox | SMART Health IT R4 sandbox (launch.smarthealthit.org). No setup is needed: `launch.html` already contains the sandbox settings. |
| Launch type | Patient standalone launch (sandbox launch type 3) |
| Settings to enter | None |

1. Open the first URL above. You see the **Call 911** button and two sign-in links.
2. Select **Sign in as the sample patient**. This uses Stevie Cormier, a made-up patient who has allergies, medications and conditions.
3. On **Patient Login**, select **Login**. The demo password is already filled in.
4. On the permission screen, review the list and select **Approve**.
5. **Success:** the browser returns to the app and shows Stevie Cormier's card, with allergies in red.
6. Try **Add or change location** and **Add or change contact**. Use made-up details.
7. Select **Create QR code**, then scan it with a phone to open the shared summary.
8. To test the offline card, turn off Wi-Fi and refresh the page.

If a saved card opens instead of the sign-in links, select **Sign out and delete the saved card** and start again. To use a different test patient, select **Sign in and choose a patient**.

## Requirement 1: Working app and clear purpose

**Who it is for:** patients, especially people in rural and remote Saskatchewan.

**Problem:** in an emergency, a person may be too sick or upset to explain their allergies and medications. Internet can be weak, and a mailing address may not tell responders where to go.

**What the user can do:**

- Open the phone dialer to 911 with one large button, even before signing in.
- See allergies, current medications and current conditions, filled in from their health record.
- Add directions to where they are, such as "Farm 20 km north of Eston, SK".
- Add an emergency contact.
- Open the last saved card without internet.
- Share a summary with a clinic by QR code.

**Changes from the starter app:** the starter showed a long list of health records and a health link. I designed SOS Healthcard as a one-screen emergency card and added the Call 911 button, red allergy section, typed location, emergency contact, offline copy and clearer messages for missing data. It leaves out stopped medications and resolved conditions, which the starter listed. It also asks for less data: immunizations and observations were removed because the card does not use them.

**Development help:** I started from my mentor's starter app and used Claude, an AI assistant, to help write and test the code from my design.

## Requirement 2: FHIR data retrieval and use

Server: `https://launch.smarthealthit.org/v/r4/sim/…/fhir` (FHIR R4, synthetic data). All requests are GET.

| Resource | Request | Used for |
| --- | --- | --- |
| Patient | `Patient/{id}` | Name, birth date, gender, and emergency contact if the record has one |
| AllergyIntolerance | `AllergyIntolerance?patient={id}&_count=100` | Allergies, reactions and risk level |
| MedicationRequest | `MedicationRequest?patient={id}&_count=100` | Current medications and how often to take them |
| Condition | `Condition?patient={id}&_count=100` | Current health conditions |

**How the resources relate:** each allergy, medication and condition record points to one patient. The sandbox gives the app the patient's ID at sign-in. The app puts that ID in every search, so it gets only that person's records. Each search returns a Bundle, which is a package of matching records.

**Where the code is:** everything is in `index.html`. `loadSummary()` makes the four requests, `search()` runs each search and opens the Bundle, and `makeCard()` turns the records into the short lines on the card.

## Requirement 3: SMART workflow and settings

Library: [fhirclient.js 3.0.1](https://docs.smarthealthit.org/client-js/), loaded from jsDelivr.

| Component | In this app |
| --- | --- |
| Launch type | Patient standalone. The user starts from the app, not from inside a hospital's record system. |
| FHIR server base URL (`iss`) | `https://launch.smarthealthit.org/v/r4/sim/{encoded launch options}/fhir`. The library asks this server where its sign-in and token pages are. |
| Client ID | `my_web_app`. This is the app's public name. It is not a password, and the app has no client secret. |
| Scopes | `launch/patient` asks the sandbox to tell the app which patient was selected. `patient/Patient.read`, `patient/AllergyIntolerance.read`, `patient/MedicationRequest.read` and `patient/Condition.read` allow reading only what the card shows. `openid` and `fhirUser` identify the person who signed in; they came with the starter app and the card does not use them. The server can grant less than the app asks for. |
| Redirect URI | `index.html`, which becomes `https://sumaselvam5.github.io/Smart-App/index.html`. The sandbox sends the browser back here after approval. In a real system it must match the address registered for the app. |
| Starting authorization | `launch.html` calls `FHIR.oauth2.authorize()`, which sends the browser to the sandbox. |
| Completing authorization | `index.html` calls `FHIR.oauth2.ready()`, which trades the one-time code for an access token. The library then sends the token with every request. |

**Flow:** app → `launch.html` → sandbox login → permission screen → back to `index.html` with a one-time code → code traded for an access token → FHIR requests with the token.

## Requirement 4: Accurate and understandable information

- **Missing details are named.** The card says "reaction not recorded" or "dosage not recorded" instead of guessing or leaving a blank.
- **An empty list is not shown as "none".** With no allergy records, the card says "No allergy information in this record. Do not assume there are no allergies."
- **A failed request gets its own message:** "Could not be loaded. Ask the patient or family."
- **A long record is flagged.** If the server has more than 100 records of one type, the card says the list is incomplete.
- **Only current items are listed.** Stopped, completed and cancelled medications, resolved or inactive conditions, and records entered in error are left out.
- **The mailing address is not shown or shared.** It may not lead responders to the patient, so the patient types directions instead.
- **Sources are labelled.** A typed location or contact is marked as added by the patient on this device.
- **The card shows its date,** and says when it is a saved copy.

## Requirement 5: Responsible development

- **Synthetic data:** the app connects to the SMART Health IT sandbox, where every patient is made up. Do not enter real patient information.
- **No secrets in the repository:** there are no passwords, tokens or client secrets in the code. The access token stays in the browser tab's session storage and is cleared by signing out.
- **Read-only:** the app never changes the health record.

**Limitations:**

- This is a demo. It is not connected to a real hospital or to 911 services.
- The saved card opens without internet, but calling 911 still needs a phone signal.
- The record may be incomplete or out of date.
- The saved card is not locked, so anyone using that device can read it.
- The QR code uses a public demonstration server and has no passcode or expiry date. Anyone with the code can open the summary.

## Requirement 6: Kill the Clipboard

A patient can show a QR code at a clinic instead of writing the same information on a paper form.

**What works today:** the app builds an International Patient Summary with the patient's details, allergies, current medications and current conditions. It encrypts the summary in the browser, stores the encrypted file on the public demo server `api.vaxx.link`, and makes a SMART Health Link with a QR code. The key that unlocks the file is inside the QR code. The code is in `createHealthLink()` and `ipsBundle()`. This feature came with the starter app; I changed it to share only current items.

**Planned next:** a passcode, an expiry date, and sharing the location and emergency contact, which are not in the QR summary yet.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The emergency card, FHIR requests, offline copy and QR sharing. The browser returns here after sign-in. |
| `launch.html` | Starts patient sign-in with `FHIR.oauth2.authorize()`. |
| `sw.js` | Keeps a copy of the app page so it opens without internet. It stores no health data or tokens. |
| `manifest.json`, `icon.png`, `icon-maskable.png` | Let a phone add SOS Healthcard to the home screen with its own icon. |
| `health.html` | Checks that the site is online. |
| `launch/`, `prompts/` | Files from the starter app, not used by SOS Healthcard. |
| `.nojekyll` | Lets GitHub Pages serve the files as they are. |

## References

[SMART App Launch](https://hl7.org/fhir/smart-app-launch/) · [FHIR R4](https://hl7.org/fhir/R4/) · [International Patient Summary](https://hl7.org/fhir/uv/ips/) · [SMART Health Links](https://hl7.org/fhir/uv/smart-health-cards-and-links/links-specification.html)
