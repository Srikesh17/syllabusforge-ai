import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { withTransaction } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';
import * as userRepository from '../repositories/user.repository.js';
import * as profileRepository from '../repositories/profile.repository.js';
import { logActivity } from './activity.service.js';

export async function register({ fullName, email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await userRepository.findUserByEmail(normalizedEmail);
  if (existing) {
    throw ApiError.conflict('An account with this email address already exists.', 'EMAIL_ALREADY_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

  const user = await withTransaction(async (client) => {
    const createdUser = await userRepository.createUser(client, {
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash
    });

    await profileRepository.createProfile(client, {
      userId: createdUser.id
    });

    return createdUser;
  });

  await logActivity(user.id, 'account_registered', 'user', user.id);

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });

  return {
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role
    },
    token
  };
}

export async function login({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await userRepository.findUserByEmail(normalizedEmail);

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  await logActivity(user.id, 'user_logged_in', 'user', user.id);

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });

  const profile = await profileRepository.findProfileByUserId(user.id);

  return {
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      profile: profile || null
    },
    token
  };
}

export async function getCurrentUser(userId) {
  const user = await userRepository.findUserById(userId);
  if (!user) {
    throw ApiError.notFound('User not found.');
  }

  const profile = await profileRepository.findProfileByUserId(userId);

  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    profile: profile || null
  };
}
