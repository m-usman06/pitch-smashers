# Pitch Smashers ko online kaise chalayein

Vercel par website aur API chalengi. Supabase mein accounts, groups, predictions, results aur schedules save honge. Supabase Cron regular updates ke liye Vercel ko request bhejega. Setup ke baad PC band kar sakte hain.

## 1. GitHub par files rakhein

1. `Pitch-Smashers-Vercel.zip` ko ek naye folder mein extract karein.
2. Apne personal GitHub account par `pitch-smashers` naam ki **Private** repository banayein. [New repository](https://github.com/new)
3. **Uploading an existing file** ya **Add file → Upload files** kholein. Extracted folder ke andar ki files aur folders drag karke **Commit changes** karein.
4. Repository khol kar dekhein. `api/[action].js`, `backend/`, `public/`, `package.json` aur `vercel.json` pehle level par hone chahiye. Sirf ZIP upload karne se Vercel files read nahi kar sakta.

Credentials sirf Vercel ke **Environment Variables** aur scheduler ki private settings mein rakhein. ZIP mein aapke local accounts, database aur passwords shaamil nahi hain. Online installation mein naya account banega.

## 2. Supabase database banayein

1. **New project** par click karein. Free plan, project name `pitch-smashers` aur Singapore region select karein. Strong database password save kar lein. [Supabase dashboard](https://supabase.com/dashboard)
2. Project tayyar hone par **Connect** kholein. Connection string mein **Transaction pooler** select karein. URI ka port `6543` hona chahiye. [Connection guide](https://supabase.com/docs/guides/database/connecting-to-postgres)
3. URI mein `[YOUR-PASSWORD]` ko brackets samet database password se replace karein. Password mein special characters hon to unhein URL-encode karein. Aap password manager se 32 random letters aur numbers ka password bhi bana sakte hain.

Pehli API request par app khud `pitch_smashers` schema aur tables banayegi. Is schema ko Supabase Data API mein expose karne ki zaroorat nahi.

## 3. Email verification tayyar karein

Chhote group ke liye ek dedicated Gmail account use kar sakte hain. **2-Step Verification** on karein. **App passwords** mein `Pitch Smashers` ke liye app password banayein. Sirf app password Vercel mein daalein. Gmail ka normal password private rakhein. [Google ki guide](https://support.google.com/accounts/answer/185833) · [App passwords](https://myaccount.google.com/apppasswords)

Agar Google account mein app passwords available nahi hain aur aapke paas verified sending domain hai to `RESEND_API_KEY` aur `EMAIL_FROM` ka pair use karein. Resend testing address se sirf apni email par test kar sakte hain. [Resend sender setup](https://resend.com/docs/api-reference/errors)

## 4. Vercel project deploy karein

1. Personal project ke liye **Hobby** plan choose karein. GitHub se sign in karke **Add New → Project** mein apni private repository **Import** karein. [Vercel import](https://vercel.com/new) · [Hobby plan](https://vercel.com/docs/plans/hobby)
2. **Framework Preset** ko **Other** aur **Root Directory** ko `./` rakhein. Node.js **24.x** select karein. Build command blank rakhein. Output directory `public` aur Singapore function region `vercel.json` mein set hain. System environment variables enabled rakhein.
3. Scheduler ke liye ek random secret banayein. Windows PowerShell ki yeh command secret ko clipboard par copy karegi. Isay password manager mein bhi save karein.

   ```powershell
   node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))" | Set-Clipboard
   ```

4. **Environment Variables** mein **Production** ke liye yeh values daalein.

   | Name | Value |
   | --- | --- |
   | `PITCH_DATABASE_URL` | Step 2 se poori Postgres URI |
   | `CRON_SECRET` | PowerShell se copy kiya hua random secret |
   | `GMAIL_USER` | Verification emails bhejne wala Gmail address |
   | `GMAIL_APP_PASSWORD` | Google se mila app password |

   Resend use kar rahe hain to dono Gmail fields ki jagah section 3 wali dono Resend fields daalein.

5. **Deploy** click karein. Project ke **Domains** se stable production URL copy karein, misaal ke taur par `https://your-project.vercel.app`. Isi URL ko share karein. App automatically `VERCEL_PROJECT_PRODUCTION_URL` use karti hai. Agar `Origin mismatch` aaye to `PUBLIC_ORIGIN` ko exact production URL par set karein, end mein slash ya path ke baghair. Environment change ke baad production redeploy karein. [Vercel system variables](https://vercel.com/docs/environment-variables/system-environment-variables)
6. Production URL ke end mein `/healthz` laga kar kholein. `"ok":true` database connection ki tasdeeq karega. Agar `503` aaye to Vercel **Logs** mein function startup status aur Production settings check karein.

## 5. PC band hone par bhi updates chalayein

Supabase mein **Integrations → Cron** kholein. Cron enable karein aur agar HTTP requests ke liye kaha jaye to `pg_net` bhi enable karein. **Create job** mein neeche wali settings use karein. [Supabase Cron guide](https://supabase.com/docs/guides/cron/quickstart)

| Setting | Value |
| --- | --- |
| Job name | `pitch-smashers-sync` |
| Schedule | `* * * * *` har minute |
| Type | HTTP request |
| Method | `POST` |
| URL | `https://your-project.vercel.app/api/cron` mein apna production domain daalein |
| Header name | `Authorization` |
| Header value | `Bearer` ke baad ek space aur wahi `CRON_SECRET` ki value, misaal `Bearer REPLACE_WITH_SECRET` |
| Content-Type | `application/json` |
| Body | `{}` |

Job save karein. Do ya teen minute baad `/healthz` refresh karein. `lastSync` ki value null se timestamp mein badalni chahiye aur agle runs par barhni chahiye. Yeh scheduler ki tasdeeq hai. Cricket feed ka status selected competition ke **Schedule** par check karein.

## 6. Public access test karein

1. Phone par Wi-Fi band karke mobile data aur private browser se production URL kholein. Agar Vercel login maange to production domain aur **Settings → Deployment Protection** ki production access settings check karein.
2. **Sign up** karein aur inbox mein aaya code enter karein. Group banayein aur invite link se doosre phone par join karein. Public website sab khol sakte hain. Group mein shamil hone ke liye invite chahiye.
3. Competition select karke prediction save karein. PC band karke phone par page reload karein aur saved prediction aur `/healthz` ka updated `lastSync` verify karein.

Free plans ki usage limits hain. Supabase Free project ek hafta inactive rahe to pause ho sakta hai. [Supabase free plan](https://supabase.com/pricing) · [Vercel Hobby limits](https://vercel.com/docs/plans/hobby)
