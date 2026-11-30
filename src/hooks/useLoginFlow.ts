"use client";

import { useCallback, useState } from "react";
import { antdMessage as message } from "@/utils/antdFeedback";
import type { UserProfile } from "@/shared/api/types";
import { AuthError, login, sendOtp, verifyOtp } from "@/services/authService";

export function useLoginFlow(onSuccess?: (user: UserProfile) => void) {
  const [phone, setPhone] = useState("");
  const [displayPhone, setDisplayPhone] = useState("");
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);

  const handleSendOtp = useCallback(async (phoneValue: string) => {
    setSendingOtp(true);
    try {
      const result = await sendOtp(phoneValue);
      setPhone(phoneValue);
      setDisplayPhone(result.displayPhone);
      setOtpModalOpen(true);
      message.success(`Kod ${result.displayPhone} nömrəsinə göndərildi`);
    } catch (error) {
      if (error instanceof AuthError) {
        message.error(error.message);
      }
    } finally {
      setSendingOtp(false);
    }
  }, []);

  const handleVerifyOtp = useCallback(
    async (otp: string) => {
      setVerifyingOtp(true);
      try {
        await verifyOtp(phone, otp);
        setOtpModalOpen(false);
        setOtpVerified(true);
        message.success("Nömrə doğrulandı");
      } catch (error) {
        if (error instanceof AuthError) {
          message.error(error.message);
        }
      } finally {
        setVerifyingOtp(false);
      }
    },
    [phone],
  );

  const handleResendOtp = useCallback(async () => {
    if (!phone) return;
    await handleSendOtp(phone);
  }, [phone, handleSendOtp]);

  const handleLogin = useCallback(
    async (password: string) => {
      setLoggingIn(true);
      try {
        const user = await login(phone, password);
        message.success(`Xoş gəldiniz, ${user.name}!`);
        onSuccess?.(user);
      } catch (error) {
        if (error instanceof AuthError) {
          message.error(error.message);
        }
      } finally {
        setLoggingIn(false);
      }
    },
    [phone, onSuccess],
  );

  const changePhone = useCallback(() => {
    setOtpModalOpen(false);
    setOtpVerified(false);
  }, []);

  return {
    phone,
    displayPhone,
    otpModalOpen,
    otpVerified,
    sendingOtp,
    verifyingOtp,
    loggingIn,
    setOtpModalOpen,
    handleSendOtp,
    handleVerifyOtp,
    handleResendOtp,
    handleLogin,
    changePhone,
  };
}
