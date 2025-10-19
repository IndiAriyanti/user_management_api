import pool from '../config/db.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';
import bcrypt from 'bcryptjs';
import { isValidEmail, isStrongPassword } from '../utils/validators.js';

// Ambil semua user (opsional)
export const getUsers = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, username, email, role, avatar_url, updated_at FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data user', error: err.message });
  }
};

// Ambil user berdasarkan ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT id, username, email, role, avatar_url, updated_at FROM users WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ message: 'User tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data user', error: err.message });
  }
};

// Upload Avatar ke Cloudinary
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Tidak ada file yang diunggah' });

    const uploadStream = () =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({ folder: 'avatars' }, (err, result) => (err ? reject(err) : resolve(result)));
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });

    const result = await uploadStream();
    const { id } = req.user;

    await pool.query('UPDATE users SET avatar_url = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [result.secure_url, id]);

    res.json({ message: 'Avatar berhasil diunggah', url: result.secure_url });
  } catch (err) {
    res.status(500).json({ message: 'Upload gagal', error: err.message });
  }
};

// Update profil user (hanya dirinya sendiri)
export const updateProfile = async (req, res) => {
  try {
    const paramId = Number(req.params.id);
    const authId = Number(req.user.id);

    if (paramId !== authId) return res.status(403).json({ message: 'Tidak diizinkan mengedit profil orang lain' });

    const { username, email, password } = req.body;

    if (email && !isValidEmail(email)) return res.status(400).json({ message: 'Email tidak valid' });
    if (password && !isStrongPassword(password)) return res.status(400).json({ message: 'Password minimal 6 karakter dan mengandung angka' });

    const fields = [];
    const values = [];
    let idx = 1;

    if (username) {
      fields.push(`username = $${idx++}`);
      values.push(username);
    }
    if (email) {
      fields.push(`email = $${idx++}`);
      values.push(email);
    }
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      fields.push(`password = $${idx++}`);
      values.push(hashed);
    }

    if (fields.length === 0) return res.status(400).json({ message: 'Tidak ada data untuk diperbarui' });

    fields.push('updated_at = CURRENT_TIMESTAMP');
    const query = `
      UPDATE users SET ${fields.join(', ')} WHERE id = $${idx} 
      RETURNING id, username, email, role, avatar_url, updated_at
    `;
    values.push(paramId);

    const { rows } = await pool.query(query, values);
    res.json({ message: 'Profil berhasil diperbarui', user: rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Update profil gagal', error: err.message });
  }
};
