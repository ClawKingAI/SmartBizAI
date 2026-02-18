import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

export interface UserProfile {
  id: string;
  username: string;
  full_name: string | null;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface UserApiKey {
  id: string;
  user_id: string;
  encrypted_api_key: string;
  key_name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const encryptApiKey = (apiKey: string): string => {
  return btoa(apiKey);
};

const decryptApiKey = (encryptedKey: string): string => {
  return atob(encryptedKey);
};

export const signUp = async (
  email: string,
  password: string,
  username: string,
  fullName?: string
): Promise<{ user: User | null; session: Session | null; error: Error | null }> => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          full_name: fullName || '',
        },
      },
    });

    if (error) throw error;

    return { user: data.user, session: data.session, error: null };
  } catch (error: any) {
    console.error('Signup error:', error);
    return { user: null, session: null, error };
  }
};

export const signIn = async (
  email: string,
  password: string
): Promise<{ user: User | null; session: Session | null; error: Error | null }> => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    return { user: data.user, session: data.session, error: null };
  } catch (error: any) {
    console.error('Sign in error:', error);
    return { user: null, session: null, error };
  }
};

export const signOut = async (): Promise<void> => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    console.log('[getCurrentUser] Fetching current user from Supabase...');
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      console.error('[getCurrentUser] ERROR:', {
        message: error.message,
        status: error.status,
        fullError: error
      });
      throw error;
    }

    if (user) {
      console.log('[getCurrentUser] User found:', {
        id: user.id,
        email: user.email,
        created_at: user.created_at
      });
    } else {
      console.warn('[getCurrentUser] No user authenticated');
    }

    return user;
  } catch (error) {
    console.error('[getCurrentUser] Exception caught:', error);
    return null;
  }
};

export const getCurrentSession = async (): Promise<Session | null> => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  } catch (error) {
    console.error('Get session error:', error);
    return null;
  }
};

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;

    const user = await getCurrentUser();
    return {
      ...data,
      email: user?.email || '',
    };
  } catch (error) {
    console.error('Get user profile error:', error);
    return null;
  }
};

export const updateUserProfile = async (
  userId: string,
  updates: { username?: string; full_name?: string }
): Promise<{ success: boolean; error: Error | null }> => {
  try {
    const { error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', userId);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error: any) {
    console.error('Update user profile error:', error);
    return { success: false, error };
  }
};

export const saveApiKey = async (
  userId: string,
  apiKey: string,
  keyName: string = 'Default Key'
): Promise<{ success: boolean; error: Error | null }> => {
  try {
    const encryptedKey = encryptApiKey(apiKey);

    const { data: existingKeys } = await supabase
      .from('user_api_keys')
      .select('id, is_active')
      .eq('user_id', userId)
      .eq('is_active', true);

    if (existingKeys && existingKeys.length > 0) {
      await supabase
        .from('user_api_keys')
        .update({ is_active: false })
        .eq('user_id', userId)
        .eq('is_active', true);
    }

    const { error } = await supabase
      .from('user_api_keys')
      .insert({
        user_id: userId,
        encrypted_api_key: encryptedKey,
        key_name: keyName,
        is_active: true,
      });

    if (error) throw error;

    return { success: true, error: null };
  } catch (error: any) {
    console.error('Save API key error:', error);
    return { success: false, error };
  }
};

export const getActiveApiKey = async (userId: string): Promise<string | null> => {
  try {
    const { data, error } = await supabase
      .from('user_api_keys')
      .select('encrypted_api_key')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return decryptApiKey(data.encrypted_api_key);
  } catch (error) {
    console.error('Get active API key error:', error);
    return null;
  }
};

export const getAllApiKeys = async (userId: string): Promise<UserApiKey[]> => {
  try {
    const { data, error } = await supabase
      .from('user_api_keys')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Get all API keys error:', error);
    return [];
  }
};

export const deleteApiKey = async (keyId: string): Promise<{ success: boolean; error: Error | null }> => {
  try {
    const { error } = await supabase
      .from('user_api_keys')
      .delete()
      .eq('id', keyId);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error: any) {
    console.error('Delete API key error:', error);
    return { success: false, error };
  }
};

export const resetPassword = async (email: string): Promise<{ success: boolean; error: Error | null }> => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;

    return { success: true, error: null };
  } catch (error: any) {
    console.error('Reset password error:', error);
    return { success: false, error };
  }
};

export const updatePassword = async (newPassword: string): Promise<{ success: boolean; error: Error | null }> => {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;

    return { success: true, error: null };
  } catch (error: any) {
    console.error('Update password error:', error);
    return { success: false, error };
  }
};

export const isAuthenticated = async (): Promise<boolean> => {
  const session = await getCurrentSession();
  return session !== null;
};
