# KodMarra

JavaScriptni o‘zbek tilida o‘rganish uchun oltita ketma-ket dars. React interfeysi, Express API va MongoDB akkauntlari ishlatiladi.

## Ishga tushirish

Node.js 22.13+ va ishlayotgan MongoDB kerak. PowerShell orqali loyiha papkasida quyidagilarni bajaring.

```powershell
npm ci
Copy-Item .env.example .env
```

`.env` ichida `MONGODB_URI` qiymatini bazangiz manziliga moslang va `npm run dev` buyrug‘ini bajaring. Brauzerda http://localhost:5173 manzilini oching. Production uchun `npm run build` va `npm start` ishlatiladi.

## Darslar

Yangi akkaunt JavaScriptga kirish darsidan boshlaydi. Dars oxiridagi **Tugatdim** tugmasi uch variantli bitta savol va bitta kod topshirig‘ini ochadi. Kod brauzerdagi ajratilgan muhitda bajariladi. Terminal natijani ko‘rsatadi. Tekshiruv konsolga chiqarilgan qatorlarni kutilgan qiymat bilan solishtiradi.

Har ikkala qism bajarilganda keyingi dars ochiladi. Uchta noto‘g‘ri kod topshirilganda 30 daqiqa kutish kerak. Savoldagi xato kod urinishini sarflamaydi. Asosiy kursning tartibi, urinishlar va kutish muddati akkauntga bog‘langan. Brauzerda qaydlar va kod qoralamalari saqlanadi.

## Tekshirish

```sh
node --test server/assessment.test.js
npm run build
```

Asos bo‘lgan loyiha — [Rafael-MIT / JavaScript Study](https://github.com/romadev-uz/javascript-study).

