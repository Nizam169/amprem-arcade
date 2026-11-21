import os from 'os';

export default async function handler(req, res) {
  const start = Date.now();
  
  // Hitung perkiraan ping ke upstream engine Google/Alight
  let upstreamLatency = null;
  try {
    const t0 = Date.now();
    await fetch('https://identitytoolkit.googleapis.com/', { method: 'HEAD' });
    upstreamLatency = Date.now() - t0;
  } catch (e) {
    upstreamLatency = null;
  }

  const memoryUsage = process.memoryUsage();
  const serverLatency = Date.now() - start;

  return res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    server: {
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.version,
      region: process.env.VERCEL_REGION || null,
      uptimeSeconds: Math.floor(process.uptime()),
    },
    performance: {
      latencyMs: serverLatency,
      upstreamLatencyMs: upstreamLatency,
      status: 'OK'
    },
    resources: {
      heapUsedMb: (memoryUsage.heapUsed / 1024 / 1024).toFixed(2),
      heapTotalMb: (memoryUsage.heapTotal / 1024 / 1024).toFixed(2),
      rssMb: (memoryUsage.rss / 1024 / 1024).toFixed(2),
      cpuCores: os.cpus()?.length ?? null,
      cpuModel: os.cpus()?.[0]?.model ?? null,
      cpuSpeedMhz: os.cpus()?.[0]?.speed ?? null
    }
  });
}
