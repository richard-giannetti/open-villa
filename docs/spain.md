# Spanish rules, and how to change them

The project was built for holiday rentals in Spain. You are responsible for following the law where you are: this is
software, not legal advice.

| Topic | What is there | What isn't |
| --- | --- | --- |
| Guest registration (Real Decreto 933/2021, SES.Hospedajes) | Online check-in collects the fields the system asks for; the owner sees and prints the sheet and marks it as sent | **Sending to SES automatically.** You still submit it yourself |
| Keeping that data | Deleted 3 years after departure by a nightly job | |
| Invoices | Numbered without gaps, locked once issued, corrected with a corrective invoice | **VeriFactu signing.** Check what applies to you before you rely on these invoices |
| Hours register | Clock in and out, corrections with a reason | |

## Using it in another country

- **Check-in fields:** `apps/pms/src/components/GuestCheckin.tsx`, `apps/pms/src/lib/checkin.ts`, and the
  `checkin_submit` database function.
- **Time zone:** the database works in `Europe/Madrid`. Search `supabase/migrations` for it and add a migration that
  redefines those functions and schedules.
- **VAT rates:** company details in the PMS, and `apps/pms/src/lib/money.ts` or the invoice screen for the choices.
- **Currency:** euros throughout.
- **Municipality list:** `apps/pms/public/municipios.json` comes from Spain's statistics office (INE).
