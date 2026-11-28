import { ApiError } from '../utils/ApiError.js';
import * as userRepository from '../repositories/user.repository.js';
import * as profileRepository from '../repositories/profile.repository.js';
import { logActivity } from './activity.service.js';

export async function getUserProfile(userId) {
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
    organization: profile?.organization || '',
    designation: profile?.designation || '',
    specialization: profile?.specialization || '',
    bio: profile?.bio || '',
    avatarUrl: profile?.avatar_url || null,
    timezone: profile?.timezone || 'UTC'
  };
}

export async function updateUserProfile(userId, data) {
  let updatedUser = null;
  if (data.fullName) {
    updatedUser = await userRepository.updateUserName(userId, data.fullName);
  }

  const updatedProfile = await profileRepository.updateProfile(userId, data);
  const user = updatedUser || (await userRepository.findUserById(userId));

  await logActivity(userId, 'profile_updated', 'user_profile', userId);

  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    organization: updatedProfile?.organization || '',
    designation: updatedProfile?.designation || '',
    specialization: updatedProfile?.specialization || '',
    bio: updatedProfile?.bio || '',
    avatarUrl: updatedProfile?.avatar_url || null,
    timezone: updatedProfile?.timezone || 'UTC'
  };
}
