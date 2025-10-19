import pool from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { isValidEmail, isStrongPassword } from '../utils/validators.js';
dotenv.config();

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) return res.status(400).json({ message: 'Semua field wajib diisi' });
    if (!isValidEmail(email)) return res.status(400).json({ message: 'Email tidak valid' });
    if (!isStrongPassword(password)) return res.status(400).json({ message: 'Password minimal 6 karakter dan mengandung angka' });

    // Cek duplikat
    const existing = await pool.query('SELECT id FROM users WHERE email = $1 OR username = $2', [email, username]);
    if (existing.rows.length) return res.status(409).json({ message: 'Email atau username sudah digunakan' });

    const hashed = await bcrypt.hash(password, 10);
    const query = 'INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id, username, email';
    const { rows } = await pool.query(query, [username, email, hashed]);

    res.status(201).json({ message: 'Registrasi berhasil', user: rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Gagal registrasi', error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const query = 'SELECT * FROM users WHERE email = $1';
    const { rows } = await pool.query(query, [email]);
    if (!rows.length) return res.status(404).json({ message: 'User tidak ditemukan' });

    const valid = await bcrypt.compare(password, rows[0].password);
    if (!valid) return res.status(401).json({ message: 'Password salah' });

    const token = jwt.sign({ id: rows[0].id, email: rows[0].email }, process.env.JWT_SECRET, {
      expiresIn: '2h',
    });
    res.json({ message: 'Login berhasil', token });
  } catch (err) {
    res.status(500).json({ message: 'Gagal login', error: err.message });
  }
};
