# ML Q&A Tətbiqi - TODO

## Verilənlər Bazası və Backend
- [x] Sual-cavab cədvəlini (questions) yaratmaq
- [x] Sual tarixçəsi cədvəlini (conversation_history) yaratmaq
- [x] Dil seçimi cədvəlini (user_preferences) yaratmaq
- [x] Verilənlər bazası migrasyonunu icra etmək (pnpm db:push)

## Backend Prosedurları
- [x] OpenAI API inteqrasiyasını qurma
- [x] Sual göndərmə prosedurunu (askQuestion) yaratmaq
- [x] Sual tarixçəsini əldə etmə prosedurunu (getHistory) yaratmak
- [x] Sual silmə prosedurunu (deleteQuestion) yaratmaq
- [x] Dil seçimi prosedurunu (setLanguage) yaratmak

## Frontend - Dizayn və Struktur
- [x] Global stil və rəng paletini qurma (index.css)
- [x] Elegant header/navbar komponenti yaratmak
- [x] Q&A ana interfeysi (Home.tsx) yaratmak
- [x] Sual tarixçəsi sidebari yaratmak
- [x] Dil seçici komponenti yaratmak

## Frontend - Funksionallıq
- [x] Sual göndərmə formu yaratmak
- [ ] Real-time streaming cavab göstərişi yaratmak
- [x] Markdown cavab renderi yaratmak
- [x] Sual tarixçəsi UI yaratmak
- [x] Sual silmə funksiyasını qurma

## Dil Dəstəyi
- [x] Azərbaycanca/İngiliscə tərcümə faylını yaratmak (i18n)
- [x] Dil seçici funksiyasını qurma
- [x] Bütün UI elementlərini tərcümə etmek

## Test və Optimizasiya
- [ ] Backend prosedurları üçün vitest testləri yaratmak
- [ ] Frontend komponentləri üçün vitest testləri yaratmak
- [ ] Performans optimizasiyası
- [ ] Responsive dizayn testi

## Dəyişikliklər (Login olmadan istifadə)
- [x] Backend-ə public askQuestion proseduru əlavə etmek
- [x] Frontend-i login olmadan istifadə üçün düzəltmek
- [x] Sual tarixçəsini localStorage-də saxlamaq
- [ ] Checkpoint yaratmak
