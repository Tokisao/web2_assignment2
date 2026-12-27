export function errorHandler(err, req, res, _next) {
  const requestIdValue = req.id || 'unknown';

  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Invalid JSON in request body',
      },
    });
  }

  console.error(`[${requestIdValue}] Unhandled error:`, err);

  res.status(500).json({
    error: {
      status: 500,
      message: 'Internal server error',
      requestId: requestIdValue,
    },
  });
}