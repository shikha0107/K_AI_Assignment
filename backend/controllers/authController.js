import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const createToken = (user) => jwt.sign(
  { id: user._id },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
);

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email });

export const register = async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
};

export const login = async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  const validPassword = user && await user.comparePassword(req.body.password);

  if (!validPassword) return res.status(401).json({ message: 'Invalid email or password' });

  res.json({ token: createToken(user), user: publicUser(user) });
};
