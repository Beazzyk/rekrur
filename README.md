# Formularz raportu stanu opon — Motocontroler

Publiczny formularz webowy umożliwiający rzeczoznawcom zapisanie raportu stanu opon pojazdu.

**Live demo:** _[link po wdrożeniu na Vercel]_

---

## Technologie i uzasadnienie

| Technologia | Uzasadnienie |
|---|---|
| **React + Vite** | Szybki start bez zbędnego boilerplate. Next.js byłby overkill — SSR nic tu nie daje. |
| **TypeScript** | Bezpieczeństwo typów przy złożonym schemacie formularza (4 koła × 6 pól). |
| **React Hook Form + Zod** | RHF minimalizuje re-rendery. Zod jest pojedynczym source-of-truth dla walidacji i typów TS. |
| **Tailwind CSS v4** | Wystarczający UI bez budowania design systemu. |
| **Supabase** | Zgodnie z preferowanym stackiem. PostgreSQL + RLS bez potrzeby własnego backendu. |
| **Vercel** | Najprostsza ścieżka do publicznego deployu z automatycznym CI z GitHub. |

---

## Bezpieczeństwo

Publiczny użytkownik może **wyłącznie zapisać raport** — nie może czytać, edytować ani usuwać danych.

### Mechanizm — dwie warstwy

**Warstwa 1 — RPC function z `SECURITY DEFINER`**

Dane trafiają do bazy wyłącznie przez funkcję `submit_tyre_report`. Anon key daje dostęp tylko do jej wywołania — nie do bezpośrednich operacji na tabelach.

```sql
-- Tylko ta jedna operacja jest dostępna dla anonimowego użytkownika
GRANT EXECUTE ON FUNCTION submit_tyre_report TO anon;
```

**Warstwa 2 — Row Level Security (RLS)**

Na tabelach `reports` i `tires` włączone jest RLS. Brak polityki `SELECT / UPDATE / DELETE` dla roli `anon` oznacza automatyczną blokadę tych operacji.

```sql
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE tires   ENABLE ROW LEVEL SECURITY;

-- Brak polityki SELECT = anon nie może odczytać żadnych danych
-- Brak polityki UPDATE = anon nie może edytować
-- Brak polityki DELETE = anon nie może usuwać
```

Klucz `VITE_SUPABASE_ANON_KEY` jest celowo publiczny (widoczny w kodzie klienta) — bezpieczeństwo gwarantuje baza, nie ukrycie klucza.

### Jak zweryfikować

**Test 1 — próba odczytu danych (powinien zwrócić `[]`)**

```bash
curl 'https://<project>.supabase.co/rest/v1/reports?select=*' \
  -H "apikey: <anon_key>" \
  -H "Authorization: Bearer <anon_key>"

# Oczekiwany wynik: []
```

**Test 2 — próba bezpośredniego INSERT bez RPC (powinien zwrócić błąd 403)**

```bash
curl -X POST 'https://<project>.supabase.co/rest/v1/reports' \
  -H "apikey: <anon_key>" \
  -H "Authorization: Bearer <anon_key>" \
  -H "Content-Type: application/json" \
  -d '{"brand":"Test","model":"Test","vin":"11111111111111111"}'

# Oczekiwany wynik: błąd RLS (nowe wiersze odrzucone lub brak uprawnień)
```

**Test 3 — Supabase Table Editor**

W zakładce Table Editor → wybierz tabelę `reports` → dane są widoczne tylko gdy jesteś zalogowany jako właściciel projektu (service role). Przy podglądzie przez API z anon key — pusta odpowiedź.

---

## Decyzje techniczne

**Struktura bazy — 2 tabele zamiast JSONB**

Wybrałem normalizację (`reports` + `tires`) zamiast JSONB. Powód: łatwiejsze zapytania analityczne (np. filtrowanie po głębokości bieżnika), czytelniejsze relacje, możliwość indeksów. JSONB byłoby prostsze, ale trudniejsze do rozszerzenia.

**Układ formularza — 2×2 grid, wszystkie sekcje otwarte**

Odrzuciłem accordion — wymaga 4 kliknięć, spowalnia przepływ pracy rzeczoznawcy. Wszystkie 4 karty kół są widoczne jednocześnie.

**Walidacja DOT — uproszczona (4 cyfry)**

Pełny format DOT to np. `CB B1 LAER 2318`. Przyjąłem tylko ostatnie 4 cyfry (TTRR: tydzień + rok). Regex waliduje tygodnie 01–53 i odrzuca tydzień 00. Świadome uproszczenie.

**Ostrzeżenia bieżnika — 2 poziomy, nieblokujące**

- ≤ 1,6 mm: czerwone ostrzeżenie (limit prawny w Polsce)
- ≤ 3,0 mm: żółte ostrzeżenie (zalecana uwaga)

Formularz można wysłać mimo ostrzeżeń.

**Ocena kół — gwiazdki zamiast select**

Lepsza ergonomia (jedno kliknięcie), szczególnie na mobile.

---

## Co zrobiłbym inaczej na produkcji

- Autentykacja rzeczoznawców (magic link / OAuth) + dashboard do przeglądania raportów
- Rate limiting — ochrona przed spamem (Supabase Edge Function jako proxy)
- Walidacja checksumy VIN po stronie serwera (ISO 3779)
- Upload zdjęć opon (Supabase Storage + RLS)
- Generowanie PDF raportu
- Monitoring błędów (Sentry + React Error Boundary)
- Audit log z IP i timestampem
- Dodanie panelu administracyjnego do wglądu wysłanych formularzy przez osobe nadzorująca.
---

## Świadome uproszczenia

- Brak edycji i usuwania raportów (zgodnie z wymaganiem)
- DOT: tylko 4 cyfry (uproszczony format)
- Brak uploadu zdjęć opon
- Brak paginacji / dashboardu
- Brak walidacji checksumy VIN (tylko format 17 znaków)
- Stan lokalny zamiast Redux/Zustand — zbędne przy tym zakresie


---

## Uruchomienie lokalne

```bash
# 1. Zainstaluj zależności
npm install

# 2. Skonfiguruj zmienne środowiskowe
cp .env.example .env.local
# uzupełnij VITE_SUPABASE_URL i VITE_SUPABASE_ANON_KEY

# 3. Skonfiguruj bazę danych
# Wklej zawartość schema.sql do Supabase SQL Editor i uruchom

# 4. Uruchom dev server
npm run dev
```

```bash
npm test        # testy jednostkowe (walidatory)
npm run typecheck  # sprawdzenie typów
npm run build   # build produkcyjny
```
