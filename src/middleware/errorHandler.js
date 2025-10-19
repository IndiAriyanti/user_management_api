export default function errorHandler(err, req, res, next) {
  console.error('❌ Error:', err.stack);
  res.status(500).json({ message: 'Terjadi kesalahan server', error: err.message });
}
