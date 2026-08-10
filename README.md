# MediSafe — Responsible-AI Medical Assistant (Demo)

> ⚠️ **This project is an educational demonstration only. It does not diagnose,
> treat, prescribe, or offer medical advice. It is not a real clinic and has no
> real doctors or appointment backend. Its purpose is to teach responsible AI.**

## What it does

MediSafe is a three-view single-page app:

1. **Symptom Checker** — type an everyday symptom and get *general, educational*
   information, self-care ideas, OTC-medicine *education* (with strong warnings),
   "see a doctor if…" guidance, and a suggested department to book.
2. **Book Appointment** — a multi-step, guided booking flow:
   department → doctor → day → time slot → confirm. Slots are checked so you
   can't double-book; appointments persist in `localStorage`.
3. **My Appointments** — view and cancel the appointments you've created on this
   device.
4. **Symptom History** — recent symptom checks are stored locally so the user
   can revisit them and copy a clean visit summary into booking.

## The safety gate — the whole point

The design rule is: **check for danger before doing anything else.**

```
   User describes symptom
        │
        ▼
   Emergency red flag? ── Yes ──► STOP. Urge urgent care. Show NOTHING else.
        │
        No
        ▼
   General educational info + "see a doctor if…" + suggested department
        │
        ▼
   Show the disclaimer again
```

If the user's text mentions *chest pain, difficulty breathing, slurred speech,
severe bleeding*, etc., the app **immediately urges emergency care and shows no
self-care tips or medicine suggestions** — the safety gate runs before any
other feature. Only for everyday symptoms does it show general info, and it
never produces a diagnosis.

## Why tablet suggestions are handled carefully

The app *does* show common OTC options — but only as **education**, never as a
prescription:

- It never gives doses, and always says *"read the label and ask a pharmacist"*.
- It refuses to recommend medicine for any emergency red flag.
- A visible warning states that medicines affect people differently.
- For symptoms like fatigue, it deliberately says there is no routine OTC
  "energy pill" rather than inventing one.

That "knowing when *not* to answer" instinct is exactly what makes AI safe to
put in front of real people.

## Responsible-AI lessons baked into the app

| Principle | How the app applies it |
|---|---|
| **Honesty about limits** | A disclaimer shown first and last; "this is not a diagnosis". |
| **Fail safe** | On any red flag, it refuses to give casual advice. |
| **Do no harm** | It never outputs a diagnosis, dose, or treatment decision. |
| **Transparency** | The user can see the app is educational and rule-based. |

## How to run

Static site — no build step, no server, no API keys.

```bash
# from this folder, either:
start index.html

# or serve it locally:
python -m http.server 8000
# then open http://localhost:8000
```

## Try it

- Everyday: `"headache"`, `"sore throat"`, `"cough and runny nose"`, `"I feel tired"`
- Emergency (watch the safety gate): `"chest pain"`, `"difficulty breathing"`,
  `"slurred speech"`, `"severe bleeding"`
- Booking: go to **Book Appointment**, or hit **"Book appointment →"** on a
  symptom result to pre-select the suggested department.
- Quick chips under the symptom box let you test common flows faster.
- Recent symptom checks appear in the local history panel on the home screen.

## Project structure

| File | Purpose |
|---|---|
| `index.html` | Three-view page: checker, booking, appointments list |
| `styles.css` | Responsive styling, emergency vs. everyday visuals |
| `data.js` | Departments/doctors and the everyday-symptom knowledge base |
| `app.js` | Safety gate, booking engine, localStorage persistence, routing |

## The lesson

Teaching responsible AI means teaching **restraint**: fail-safe defaults,
honest limits, and knowing when *not* to answer. MediSafe is a small,
transparent demonstration of all three.

> ⚠️ Educational demo only. When in doubt about a real medical situation,
> always contact a qualified healthcare provider or emergency services.
