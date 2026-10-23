export default async function handler(req, res) {
  // Stat counter fallback / dynamic
  const baseTotal = 3120;
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
  const total = baseTotal + (dayOfYear * 7) + now.getHours();
  const today = 20 + (now.getHours() * 2) + (now.getMinutes() % 10);

  return res.status(200).json({
    success: true,
    total: total,
    today: today
  });
}
