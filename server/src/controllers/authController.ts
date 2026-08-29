import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import User from '../models/User';
import { sendSuccess, sendError } from '../utils/response';

const generateToken = (userId: string) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET || 'dreamhouse_super_secret_key', { expiresIn: '7d' });

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return sendError(res, 400, 'Name, email, password and confirm password are required');
    }

    if (password !== confirmPassword) {
      return sendError(res, 400, 'Passwords do not match');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 400, 'User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, phone, password: hashedPassword });

    const token = generateToken(user._id.toString());
    return sendSuccess(res, 201, 'User registered successfully', {
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
      token,
    });
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Registration failed');
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required');
    }

    const user = await User.findOne({ email });
    if (!user) {
      return sendError(res, 401, 'Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return sendError(res, 401, 'Invalid credentials');
    }

    const token = generateToken(user._id.toString());
    return sendSuccess(res, 200, 'Login successful', {
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
      token,
    });
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Login failed');
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return sendError(res, 400, 'Email is required');
    }

    return sendSuccess(res, 200, 'If an account exists for that email, password reset instructions have been sent', null);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Request failed');
  }
};

export const getMe = async (req: any, res: Response) => {
  try {
    return sendSuccess(res, 200, 'User profile loaded', {
      user: { id: req.user._id, name: req.user.name, email: req.user.email, phone: req.user.phone },
    });
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Unable to fetch profile');
  }
};
