# PsalmTech Solutions: setup guide

Live site: **https://psalmtechsol.vercel.app**

Already done for you: the database (tables, security rules, Power BI course), the public Vercel keys (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`), and the site address.

What's left is below. Each step is a few clicks.

---

## 1. Supabase: login settings (5 min)

**a. Site address.** Supabase → **Authentication → URL Configuration**
- **Site URL:** `https://psalmtechsol.vercel.app`
- **Redirect URLs → Add URL:** `https://psalmtechsol.vercel.app/auth/callback`

**b. Make login emails show a 6-digit code.** Supabase → **Authentication → Emails → Templates → Magic Link**. Replace the subject and message with:

- Subject: `Your PsalmTech login code`
- Message:

```html
<h2>Your PsalmTech login code</h2>
<p>Enter this code on the login page:</p>
<p style="font-size:30px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
<p>Or <a href="{{ .ConfirmationURL }}">click here to log in</a>.</p>
<p>The code expires in 1 hour. If you didn't ask for it, ignore this email.</p>
```

Do the same for the **Confirm signup** template, so new accounts get a code too.

**c. Copy your secret key.** Supabase → **Project Settings → API Keys** → **Secret keys** → copy the key that starts `sb_secret_…`. Keep it private. You'll paste it into Vercel in step 3.

## 2. Brevo: free email sending (10 min)

Brevo sends your update emails (300 a day free), and the login code emails. Supabase's built-in sender only allows a few emails per hour.

1. Sign up at **brevo.com** with psalmtech0@gmail.com.
2. **Senders, Domains & Dedicated IPs → Senders → Add a sender:** name `PsalmTech Solutions`, email `psalmtech0@gmail.com`. Confirm the email Brevo sends you.
3. **SMTP & API → API Keys → Generate a new API key** (name: `psalmtech-website`). Copy it; it starts `xkeysib-…`.
4. **SMTP & API → SMTP tab:** note the **Login** and click **Generate a new SMTP key**. Copy that too.
5. Back in Supabase → **Authentication → Emails → SMTP Settings → Enable custom SMTP:**
   - Sender email `psalmtech0@gmail.com` · Sender name `PsalmTech Solutions`
   - Host `smtp-relay.brevo.com` · Port `587`
   - Username: your Brevo SMTP **Login** · Password: the **SMTP key**
   - Save. Then **Authentication → Rate Limits** → set *emails per hour* to `100`.

> Emails sent from a Gmail address sometimes land in spam. When you buy a domain (e.g. psalmtech.com.ng), add it in Brevo and switch the sender to `hello@yourdomain`. That fixes it.

## 3. Vercel: secret keys (3 min)

Vercel → project **psalmtech** → **Settings → Environment Variables** → add each one (tick Production, Preview and Development):

| Name | Value |
|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | the Supabase `sb_secret_…` key (step 1c) |
| `BREVO_API_KEY` | the Brevo `xkeysib-…` key (step 2.3) |
| `EMAIL_FROM` | `psalmtech0@gmail.com` |
| `PAYSTACK_SECRET_KEY` | from step 5 (put `sk_test_placeholder` for now) |

Then **Deployments → ⋯ on the latest → Redeploy**.

## 4. Make yourself the admin (2 min)

1. Open the site → **Log in** → enter psalmtech0@gmail.com → **Get code** → type the code.
2. Tell Claude "I've signed up" and it will switch your account to admin. Or run this yourself in Supabase → SQL Editor:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'psalmtech0@gmail.com');
```

3. Refresh. You'll see **Admin dashboard** in the menu (or go to `/admin`).

## 5. Payments: Paystack (when you're ready to sell)

1. Create an account at **paystack.com** (Nigeria).
2. **Settings → API Keys & Webhooks:** copy the **Test Secret Key** into Vercel as `PAYSTACK_SECRET_KEY`, then Redeploy. Set the **Test Webhook URL** to `https://psalmtechsol.vercel.app/api/paystack/webhook`.
3. Set the fee in **Admin → Courses → Data Analytics with Power BI**.
4. Test with a second account; Paystack shows test card details at checkout in test mode.
5. After Paystack approves your business: switch to the **Live Secret Key** and **Live Webhook URL**, then Redeploy.

---

## Everyday use

**Announce a discount or news:** Admin → **Send Updates**. Write a headline and message, add an optional button (e.g. "Register now" → course link), tick *Email all subscribers*, and send. You'll then get a ready-made WhatsApp message to copy into your broadcast list or status. You can also post it to a course's students at the same time.

**Scrolling banner:** Admin → Send Updates → *Scrolling banner*. Change the text and offer whenever you run a promotion.

**Subscribers:** Admin → **Subscribers**. People who signed up from the pop-up, the footer or account creation. Download the CSV, or copy all WhatsApp numbers for a WhatsApp Business broadcast list. Broadcasts only reach people who have saved your number.

**Add lessons:** Admin → Courses → open the course → open a module → *Add a lesson*. Upload videos to YouTube as **Unlisted** and paste the link. Attach slides, datasets and PDFs directly; only enrolled students can download them.

**Assignments & grading:** create them on the course page; grade in **To Grade**.

**Bank transfers:** Admin → Students → *Enrol a student manually*.

**Client reviews:** on GitHub, edit `src/content/reviews.ts`. Change `approved: false` to `true` for each client who agreed. The site updates automatically.

## Good to know

- **Free plans:** Supabase pauses a project after about a week with no visitors; open the dashboard and click *Restore* if that happens. Brevo's free plan allows 300 emails a day.
- **Login options:** email code (default) or password. Google sign-in is optional: Supabase → Authentication → Providers → Google.
- **Your own domain:** Vercel → Settings → Domains. Then update `NEXT_PUBLIC_SITE_URL`, the Supabase Site URL and Redirect URL, and the Paystack webhook.
