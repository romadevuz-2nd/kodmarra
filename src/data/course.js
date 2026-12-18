export const course = {
  "js-intro": {
    "question": "console.log() natijani qayerga chiqaradi?",
    "options": [
      "Sarlavhaga",
      "Konsolga",
      "Manzil qatoriga"
    ],
    "task": "Konsolga Salom, dunyo! matnini chiqaring.",
    "starter": "// Matnni console.log yordamida chiqaring"
  },
  "variables": {
    "question": "Qaysi kalit so‘z qiymatni keyin almashtirishga imkon beradi?",
    "options": [
      "const",
      "return",
      "let"
    ],
    "task": "balans 40 ga teng. Unga 15 qo‘shing va yangi balansni konsolga chiqaring.",
    "starter": "let balans = 40;"
  },
  "conditions": {
    "question": "if sharti false bo‘lsa, qaysi blok ishlaydi?",
    "options": [
      "else",
      "return",
      "const"
    ],
    "task": "ball 60 yoki undan katta bo‘lsa O‘tdi, aks holda Qayta deb chiqaring.",
    "starter": "let ball = 72;",
    "paragraph": "Shart rost bo‘lsa if bloki ishlaydi. Qolgan holatlarni else bilan boshqaring. Masalan, xarid summasiga qarab yetkazib berish haqini tanlash mumkin.",
    "example": "const summa = 80;\nif (summa >= 100) {\n  console.log('Bepul');\n} else {\n  console.log('Pulli');\n}"
  },
  "functions": {
    "question": "Funksiyadan qiymatni nima qaytaradi?",
    "options": [
      "console",
      "return",
      "let"
    ],
    "task": "ikkiBaravar(son) funksiyasini yozing. 6 va 9 uchun natijalarni alohida qatorlarda chiqaring.",
    "starter": "function ikkiBaravar(son) {\n  // Natijani qaytaring\n}\nconsole.log(ikkiBaravar(6));\nconsole.log(ikkiBaravar(9));",
    "paragraph": "Funksiya argumentni parametr orqali oladi. return natijani chaqirilgan joyga qaytaradi. Bitta funksiyani turli qiymatlar bilan sinang.",
    "example": "function kvadrat(son) {\n  return son * son;\n}\nconsole.log(kvadrat(3)); // 9"
  },
  "arrays": {
    "question": "Massivning birinchi elementi qaysi indeksda?",
    "options": [
      "0",
      "1",
      "−1"
    ],
    "task": "ranglar massividan oxirgi elementni olib konsolga chiqaring.",
    "starter": "const ranglar = [\"oq\", \"qora\", \"yashil\"];",
    "paragraph": "Massiv qiymatlarni tartib bilan saqlaydi. Indeks 0 dan boshlanadi. length elementlar sonini beradi, oxirgi indeks esa length − 1.",
    "example": "const shaharlar = ['Marg‘ilon', 'Quva'];\nconsole.log(shaharlar[0]); // Marg‘ilon\nconsole.log(shaharlar.length); // 2"
  },
  "dom": {
    "question": "Element ichidagi oddiy matn qaysi xususiyatda saqlanadi?",
    "options": [
      "className",
      "style",
      "textContent"
    ],
    "task": "p elementini yarating, unga Tayyor matnini bering va elementning textContent qiymatini chiqaring.",
    "starter": "const xabar = document.createElement('p');",
    "paragraph": "DOM sahifadagi elementlarni JavaScript obyektlari sifatida boshqarishga imkon beradi. createElement yangi element yaratadi. textContent orqali uning matnini yozish va o‘qish mumkin.",
    "example": "const sarlavha = document.createElement('h2');\nsarlavha.textContent = 'Yangiliklar';\nconsole.log(sarlavha.textContent);"
  }
};
export const sequence = Object.keys(course);
