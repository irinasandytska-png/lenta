// Отправляет одно пробное уведомление на подписанное устройство.
import * as webpush from "web-push";
import fs from "node:fs";

const quotes = JSON.parse(fs.readFileSync("quotes.json", "utf8"));
const id = Number(process.env.QUOTE_ID || 144);
const delay = Number(process.env.DELAY || 20);
const q = quotes.find((x) => x.id === id);
if (!q) { console.error("Нет цитаты с номером " + id); process.exit(1); }

let sub;
try { sub = JSON.parse(process.env.TEST_SUBSCRIPTION); }
catch { console.error("Секрет TEST_SUBSCRIPTION пуст или скопирован не полностью."); process.exit(1); }

webpush.setVapidDetails(process.env.SITE_URL, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);

const payload = JSON.stringify({
  title: "Цитата дня",
  body: "«" + q.text + "» — " + q.author,
  quote: id,
  url: "./#quote=" + id,
});

console.log("Жду " + delay + " с. Заблокируйте телефон.");
await new Promise((r) => setTimeout(r, delay * 1000));
try {
  const res = await webpush.sendNotification(sub, payload, { TTL: 3600, urgency: "high" });
  console.log("Отправлено. Ответ сервера: " + res.statusCode);
} catch (err) {
  console.error("Ошибка отправки. Код: " + err.statusCode + ". " + (err.body || err.message));
  if (err.statusCode === 404 || err.statusCode === 410) console.error("Подписка недействительна: включите уведомления на телефоне заново и обновите секрет.");
  process.exit(1);
}
