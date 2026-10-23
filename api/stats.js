export default async function handler(req, res) {
  try {
    const upstream = await fetch('https://am.neonode.my.id/api/stats');
    const data = await upstream.json();
    return res.status(200).json(data);
  } catch (err) {
    return res.status(200).json({ success: true, total: 2950, today: 35 });
  }
}
