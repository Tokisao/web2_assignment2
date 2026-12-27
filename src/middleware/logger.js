export function logger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Math.round(Number(process.hrtime.bigint() - start) / 1_000_000);
    const shortId = (req.id || '00000000').slice(0, 8);
    const timestamp = new Date().toISOString();
    console.log(
      `[${timestamp}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`
    );
  });

  next();
}