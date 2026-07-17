export const notFound = (req, res) => res.status(404).json({ message: 'Route not found' });

export const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid resource ID' });
  if (err.code === 11000) return res.status(409).json({ message: 'An account with this email already exists' });

  const status = err.status || 500;
  res.status(status).json({ message: status < 500 ? err.message : 'Something went wrong' });
};
