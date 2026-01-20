import { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';

export function useFileAssociation() {
  const [isRegistered, setIsRegistered] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkRegistration = useCallback(async () => {
    try {
      const registered = await invoke<boolean>('is_file_association_registered');
      setIsRegistered(registered);
    } catch (err) {
      console.error('Failed to check file association:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkRegistration();
  }, [checkRegistration]);

  const register = useCallback(async () => {
    try {
      await invoke<string>('register_file_association');
      setIsRegistered(true);
      return { success: true, message: 'FlipMD is now the default .md file handler' };
    } catch (err) {
      return { success: false, message: String(err) };
    }
  }, []);

  const unregister = useCallback(async () => {
    try {
      await invoke<string>('unregister_file_association');
      setIsRegistered(false);
      return { success: true, message: 'File association removed' };
    } catch (err) {
      return { success: false, message: String(err) };
    }
  }, []);

  return {
    isRegistered,
    isLoading,
    register,
    unregister,
  };
}
