# Marvis

## Nedir?

Marvis, Anthropic'in Claude modelini kullanan basit bir web tabanli sohbet asistanidir.
Tarayicidan acilan bir sohbet ekrani uzerinden mesaj yazarsiniz, Marvis Claude API'sine
istek atar ve cevabi ayni ekranda gosterir.

## Nasil yapildi?

Proje iki parcadan olusur:

- **Backend** (`server.js`): Node.js + Express ile yazilmis kucuk bir HTTP sunucusu.
  `@anthropic-ai/sdk` kutuphanesi ile Claude API'sine baglanir. `public/` klasorundeki
  statik dosyalari servis eder ve `/api/chat` adinda tek bir endpoint sunar.
- **Frontend** (`public/`): Derleme adimi gerektirmeyen sade HTML/CSS/JS. Kullanici
  mesaj gonderdiginde `fetch` ile backend'e istek atar ve gelen cevabi sohbet
  kutucuklari halinde gosterir.

## Nasil calisir?

1. Tarayici sayfayi actiginda `app.js`, `localStorage`'da rastgele bir `sessionId`
   olusturur (ya da varsa mevcut olani kullanir). Bu, ayni kullanicinin sohbet
   gecmisini backend'de tutmaya yarar.
2. Kullanici bir mesaj yazip gonderdiginde, frontend `{ sessionId, message }`
   gövdesiyle `POST /api/chat` cagirir.
3. Backend, o `sessionId`'ye ait konusma gecmisini bellekte (`Map`) tutar, yeni
   mesaji gecmise ekler ve tum gecmisi Claude API'sine (`anthropic.messages.create`)
   gonderir.
4. Claude'dan gelen cevap gecmise eklenir ve frontend'e JSON olarak donulur.
5. Frontend cevabi ilgili sohbet kutucugunda gosterir.

Konusma gecmisi yalnizca sunucu bellekte tutulur; sunucu yeniden baslatildiginda
sifirlanir (kalici depolama yoktur).

## Kurulum ve calistirma

```bash
npm install
cp .env.example .env   # ANTHROPIC_API_KEY degerini kendi anahtariniz ile doldurun
npm start
```

Sunucu varsayilan olarak `http://localhost:3000` adresinde calisir.

### Ortam degiskenleri

| Degisken            | Aciklama                                   | Varsayilan      |
|---------------------|---------------------------------------------|-----------------|
| `ANTHROPIC_API_KEY`  | Claude API anahtari (zorunlu)                | -               |
| `PORT`               | Sunucunun dinleyecegi port                  | `3000`          |
| `MARVIS_MODEL`       | Kullanilacak Claude modeli                  | `claude-sonnet-5` |
