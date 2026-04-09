# Solih Farzand — Darslarni Qiziqarli Qilish Yo'llari

> Maqsad: O'quvchi har kuni ixtiyoriy ravishda kirib, dars o'tishni istasin.

---

## 1. Kontent Formatlari

Hozirgi holat: `video`, `text`, `quiz` (multiple choice)

### 1.1 Flashcard (Yodlash kartochkalari)

Arabic so'zlar, hadis matnlari, Qur'on oyatlari uchun ideal.

**Qanday ishlaydi:**
- Old tomoni: Arabic so'z yoki oyat
- Orqa tomoni: Tarjima + transkripsiya
- O'quvchi "Bildim / Bilmadim" tugmasi bosadi
- Bilmaganlar navbat kutadi, bilganlar keyingi sessiyaga o'tadi (Spaced Repetition)

**Texnik jihat:**
```
Lesson.type: 'flashcard'
Exercise: { front: LocalizedText, back: LocalizedText, hint?: string }
```

**Misol:** "Ikhlas surasi so'zlari" flashcard seti — 10 ta karta, 5 daqiqa.

---

### 1.2 Fill-in-the-blank (Bo'shliq to'ldirish)

Oyat, hadis yoki ta'rif matnining bir so'zi o'chiriladi.

**Qanday ishlaydi:**
```
"Innallaha ma'as _____"  →  [ sobireen ]
```
- Variant berish yoki erkin yozish mumkin
- Xato bo'lsa to'g'ri javob va izoh ko'rsatiladi

**Qachon ishlatish:** Grammar, tajvid qoidalari, hadis matnlarini yodlashda.

---

### 1.3 Audio Dars

Tajvid, tilovat, Arabic talaffuz uchun **eng muhim format**.

**Qanday ishlaydi:**
- Muallim audio yozib yuklaydi (MP3/Cloudinary)
- O'quvchi eshitadi → keyin o'zi takrorlash rejimi (ixtiyoriy)
- Mobilda fon rejimida eshitish (background audio)

**Qo'shimcha:** "Ushbu satrdan tinglash" — vaqt belgisi (timestamp) bilan o'tish.

---

### 1.4 Matching (Juftlashtirish)

Ikki ustun: chapda so'z, o'ngda tarjima — chiziq tortib moslashtirish.

```
Sabr      ←→  Терпение / Patience / Сабр
Shukr     ←→  Благодарность
Taqvo     ←→  Богобоязненность
```

Mobilda drag-and-drop, webda chiziq tortish.

---

### 1.5 True/False (To'g'ri/Noto'g'ri)

Hadis yoki fiqh masalasida tez tekshirish:

```
"Namoz vaqtida niyat qilish shart" → To'g'ri ✓ / Noto'g'ri ✗
```

Har bir javobdan keyin qisqacha izoh + dalil (hadis/oyat) chiqadi.

---

## 2. Gamification Tizimi

### 2.1 XP va Level (Daraja) Tizimi

Hozir XP bor, lekin daraja yo'q. Darajalar o'quvchini rag'batlantiradi.

| Daraja | Nom (uz) | Nom (ar) | XP chegara |
|--------|----------|----------|------------|
| 1 | Mubtadiy | مبتدئ | 0 |
| 2 | Talib | طالب | 500 |
| 3 | Murakkab | مركب | 1500 |
| 4 | Muhtaram | محترم | 3000 |
| 5 | Olim | عالم | 6000 |
| 6 | Faqih | فقيه | 10000 |
| 7 | Ustoz | أستاذ | 20000 |

Profil sahifasida progress bar bilan ko'rsatiladi.

---

### 2.2 Badge (Nishon) Tizimi

O'quvchi muayyan yutuqqa erishganda badge oladi.

| Badge | Shart | Emoji |
|-------|-------|-------|
| Birinchi qadam | 1 ta dars tugatish | 🌱 |
| Haftachilik | 7 kun streak | 🔥 |
| Oylik | 30 kun streak | 🌙 |
| Qur'on talibi | Qur'on kategoriyasidan 1 kurs | 📖 |
| Hadis muhaddisi | Hadis kategoriyasidan 1 kurs | 📜 |
| Faqih | Fiqh kursi tugallash | ⚖️ |
| Quiz king | 10 ta quizda 100% | 👑 |
| Tez yulduz | 1 kursni 3 kunda tugatish | ⚡ |
| Til ustasi | 3 ta tilda dars o'tish | 🌐 |
| Rekordchi | 60 kun streak | 🏆 |

Profilga qo'shiladi, leaderboard'da ko'rinadi.

---

### 2.3 Daily Challenge (Kunlik Topshiriq)

Har kuni soat 00:00 da yangilanadi. Barcha foydalanuvchilarga bir xil savol.

**Qanday ishlaydi:**
- 1 ta savol (quiz/flashcard/fill-blank)
- Javob berish muddati: shu kun tugaguncha
- To'g'ri javob: +50 XP bonus
- 3 kun ketma-ket to'g'ri: +150 XP bonus
- Kunlik topshiriq leaderboard'da alohida ko'rsatiladi

**Push notification:** "Bugungi topshiriq sizni kutmoqda! ☀️"

---

### 2.4 Haftalik Musobaqa (Weekly League)

- Har dushanba yangi hafta boshlanadi
- O'quvchilar ligalarga bo'linadi (10 nafar guruh)
- Hafta oxirida top-3 badge oladi
- Pastki 3 ta pastroq ligaga tushadi (Duolingo uslubi)

Ligalar: Bronza → Kumush → Oltin → Olmос

---

### 2.5 Streak Freeze (Streak Muzlatish)

Streak uzilmasligi uchun 1 kunlik "muzlatish" imkoniyati.

- Haftada 1 marta bepul
- XP bilan sotib olish mumkin (100 XP = 1 freeze)
- Mobil push bildirishnoma: "Bugun hali dars o'tmadingiz! Streak saqlab qolish uchun ⏰"

---

## 3. Micro-learning Tamoyillari

### 3.1 Dars uzunligi

| Dars turi | Tavsiya etilgan uzunlik |
|-----------|------------------------|
| Video | 3–7 daqiqa |
| Matn | 300–500 so'z |
| Quiz | 5–10 savol |
| Flashcard | 10–15 karta |
| Audio | 2–5 daqiqa |

**Qoida:** 1 dars = 1 tushuncha. Ko'proq bo'lsa — 2 ta darsga bo'ling.

---

### 3.2 Dars Tuzilishi (Ideal Format)

```
1. Hook (30 sek)     — "Nega bu muhim?"
2. Kontent (3-5 min) — Video/audio/matn
3. Mustahkamlash     — Quiz yoki flashcard
4. Xulosa (30 sek)   — Asosiy fikr
5. Keyingi qadam     — "Endi nimani o'rganasiz?"
```

---

### 3.3 Progress Vizualizatsiya

- Kurs ichida darslar yo'l sifatida ko'rsatiladi (Duolingo path)
- Tugallangan: yashil ✅, Joriy: to'liq ko'rinadi, Keyingi: qulf 🔒
- Har 5 darsdan keyin "Mini boss" — qiyin quiz

---

## 4. Ijtimoiy Funksiyalar

### 4.1 Dars Kommentariyalari

Har bir dars ostida savol-javob bo'limi:
- O'quvchi savol qoldiradi
- Muallim yoki boshqa o'quvchilar javob beradi
- Eng yaxshi javob "Muallim javobi" sifatida pinlanadi

---

### 4.2 Do'st Taklif Qilish

- Taklif havolasi orqali do'st qo'shilsa: ikkalasiga +100 XP bonus
- Do'stlar ro'yxatida streak va XP ko'rinadi
- "Do'sting seni o'tib ketdi!" bildirishnomasi (motivatsiya)

---

### 4.3 Guruh O'qish (Study Group)

- 2–5 o'quvchi guruh tuzadi
- Guruh uchun umumiy haftalik maqsad (masalan, "500 XP yig'amiz")
- Guruh chat (ixtiyoriy, keyingi versiya)

---

## 5. Motivatsiya Mexanizmlari

### 5.1 Bildirishnomalar (Smart Push)

| Vaqt | Xabar |
|------|-------|
| Ertalab 08:00 | "Bugungi darsni boshlaysizmi? ☀️" |
| Kechqurun 20:00 | "Bugun hali dars o'tmadingiz 🌙" |
| Streak xavfda | "Streakingiz xavfda! 1 soat qoldi ⚠️" |
| Yutuq | "Yangi badge oldingiz: 🔥 Haftachilik!" |
| Do'st | "Abdulloh sizi o'tib ketdi! Hozir o'qing 💪" |

---

### 5.2 Onboarding (Birinchi Tajriba)

Yangi o'quvchi uchun:
1. Qiziqish testi (qaysi mavzular?) — 3 savol
2. Qancha vaqt o'tkazmoqchi? — 5 / 10 / 15 daqiqa/kun
3. Birinchi darsni darhol boshlash
4. Darhol XP va birinchi badge → "Birinchi qadam 🌱"

**Maqsad:** 5 daqiqa ichida birinchi "yutuq" his qilsin.

---

### 5.3 Return Hook (Qaytish sababi)

- "Kecha o'tgan joyingizdan davom eting" — bosh sahifada
- "Siz __ kundan beri yo'q edingiz. Qaytganingizdan xursandmiz!" — mehribon xabar
- "Bu hafta __ o'quvchi yangi dars o'tdi" — ijtimoiy proof

---

## 6. Qo'shimcha G'oyalar

### 6.1 Ramadonga Maxsus Reja

30 kunlik "Ramazon dasturi":
- Har kuni 1 ta maxsus dars (30 ta dars = 30 kun)
- Alohida badge: "Ramazon Talibi 🌙"
- Kunlik sahur/iftorga oid qisqacha eslatma

---

### 6.2 Sertifikat

Kurs tugallanganda:
- PDF sertifikat yuklanadi
- Ismi, kurs nomi, sana, muhr
- LinkedIn / ijtimoiy tarmoqlarda ulashish tugmasi

---

### 6.3 Offline rejim (Mobil)

- Darsni oldindan yuklab olish (video/audio/flashcard)
- Internet bo'lmasa ham o'qish
- Ulanish tiklanganda progress sinxronlashadi

---

## Amalga Oshirish Tartibi (Prioritet)

```
1-bosqich (tez, ta'sirchan):
  ✅ Flashcard dars turi
  ✅ Badge tizimi (10 ta badge)
  ✅ Level/daraja tizimi

2-bosqich (o'rta):
  ⬜ Daily challenge
  ⬜ Fill-in-the-blank
  ⬜ Streak freeze
  ⬜ Smart push notifications

3-bosqich (keyinroq):
  ⬜ Haftalik liga
  ⬜ Audio dars format
  ⬜ Guruh o'qish
  ⬜ Sertifikat PDF
  ⬜ Offline rejim
```

---

---

## 7. Bolalar Uchun Yodlashni Osonlashtirish

### 7.1 Spaced Repetition (Aqlli Takrorlash)

Flashcard'larni algoritm bilan takrorlash — bilgan kartani kamroq, bilmaganini ko'proq ko'rsatish.

- Bugun 5 karta → ertaga 8 karta → hafta o'tib qaytadi
- SM-2 algoritmi asosida (Anki uslubi)
- "Bugungi takrorlash: 12 karta" kunlik eslatma

---

### 7.2 Audio + Matn Birga

Oyat yoki hadis audio talaffuzi bilan matnni bir vaqtda ko'rsatish.

- Har bir so'z o'qilayotganda ajralib turadi (karaoke uslubi)
- Bola o'qiyotganda ovozli takrorlash tugmasi
- Tajvid qoidalari uchun ideal

---

### 7.3 Yodlash Mashqi (Memorization Drill)

Oyatning birinchi so'zini ko'rsatib qolganini yozish yoki tanlash.

```
"Bismillahi..." → O'quvchi keyingi so'zni tanlaydi
So'zma-so'z ochib borish (reveal word by word)
```

**Variantlar:**
- 🔤 Harflarni to'g'ri tartibga solish
- ✍️ Bo'sh joyni to'ldirish (audio bilan birga)

---

### 7.4 Drag & Drop Tartibga Solish

Oyat yoki hadis so'zlarini to'g'ri tartibga solish.

```
[ الرَّحِيم ] [ بِسْمِ ] [ الرَّحْمَن ] [ اللَّه ]
→ O'quvchi to'g'ri tartibga qo'yadi
```

Mobilda drag-and-drop, webda bosib joylashtirish.

---

### 7.5 Rasm → Ma'no Matching

Arabcha so'z + rasm juftlashtirish (Arabcha o'rganish uchun).

```
🌙 ←→ قَمَر (oy)
☀️ ←→ شَمْس (quyosh)
📖 ←→ كِتَاب (kitob)
```

Kichik bolalar uchun eng samarali format.

---

### 7.6 "Boss" Darslar (Takrorlash Bosqichi)

Har 5 darsdan keyin mini-boss — o'tgan mavzulardan aralash savol.

- O'tsa: ⭐ yulduz + bonus XP
- O'tmasa: zaif mavzular qayta ko'rsatiladi
- Boss'ni yenggan o'quvchiga maxsus badge

---

### 7.7 Leaderboard (Sinf Reytingi)

O'quvchilar yoki do'stlar bilan XP taqqoslash.

- Haftalik reyting (top-10)
- O'qituvchi o'z sinfining reytingini ko'radi
- "Do'sting seni o'tib ketdi! 💪" motivatsiya bildirishi

---

### 7.8 Ota-ona / O'qituvchi Dashboard

- Bola qaysi oyatni necha marta takrorlagani
- Qaysi mavzuda xato ko'p qilayotgani
- Haftalik hisobot (email yoki Telegram)

---

## Yodlash Uchun Amalga Oshirish Tartibi

```
1-bosqich (tez):
  ⬜ Audio + matn birga (karaoke uslubi)
  ⬜ Drag & drop so'z tartibi

2-bosqich (o'rta):
  ⬜ Spaced repetition algoritmi (flashcard uchun)
  ⬜ Memorization drill (so'zma-so'z ochish)
  ⬜ Boss darslar

3-bosqich (keyinroq):
  ⬜ Rasm → ma'no matching
  ⬜ Ota-ona dashboard
  ⬜ Sinf leaderboard
```

---

> "Ilm o'rganish — eng yaxshi ibodat."
> — Maqsad: har bir dars o'quvchini bir qadam yaxshiroq qilsin.
