const axios = require("axios");
const { createLogger, transports, format } = require("winston");

const logger = createLogger({
  format: format.combine(format.timestamp(), format.simple()),
  transports: [new transports.Console()]
});

const NOTIF_URL = "http://4.224.186.213/evaluation-service/notifications";
const TOKEN = "your_token_here";
const TOP_N = 10;

const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

async function fetchNotifications() {
  logger.info("Fetching notifications from API");
  const res = await axios.get(NOTIF_URL, {
    headers: { Authorization: `Bearer ${TOKEN}` }
  });
  return res.data.notifications;
}

function scoreNotification(notif) {
  const typeScore = TYPE_WEIGHT[notif.Type] || 0;
  const age = (Date.now() - new Date(notif.Timestamp).getTime()) / 1000;
  const recencyScore = Math.max(0, 1 - age / 86400);
  return typeScore * 0.7 + recencyScore * 0.3;
}

async function getTopNotifications(n = TOP_N) {
  const all = await fetchNotifications();
  logger.info(`Scoring ${all.length} notifications`);

  const unread = all.filter(n => !n.isRead);
  const scored = unread.map(n => ({ ...n, score: scoreNotification(n) }));
  scored.sort((a, b) => b.score - a.score);

  const top = scored.slice(0, n);
  logger.info(`Top ${n} notifications selected`);
  return top;
}

async function main() {
  const top = await getTopNotifications(TOP_N);
  console.log(`\nTop ${TOP_N} Priority Notifications:\n`);
  top.forEach((n, i) => {
    console.log(`${i + 1}. [${n.Type}] ${n.Message} | Score: ${n.score.toFixed(3)} | ${n.Timestamp}`);
  });
}

main().catch(err => logger.error(err.message));