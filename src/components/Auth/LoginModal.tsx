"use client";

import { Modal } from "antd";
import type { UserProfile } from "@/shared/api/types";
import { useLoginFlow } from "@/hooks/useLoginFlow";
import PhoneLoginStep from "./PhoneLoginStep";
import PasswordLoginStep from "./PasswordLoginStep";
import OtpVerificationModal from "./OtpVerificationModal";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: (user: UserProfile) => void;
}

export default function LoginModal({ open, onClose, onSuccess }: Props) {
  const flow = useLoginFlow((user) => {
    onClose();
    onSuccess?.(user);
  });

  return (
    <>
      <Modal
        open={open}
        onCancel={onClose}
        footer={null}
        centered
        width={440}
        destroyOnHidden
      >
        <div className="pt-2">
          {!flow.otpVerified ? (
            <PhoneLoginStep
              compact
              loading={flow.sendingOtp}
              onSubmit={flow.handleSendOtp}
            />
          ) : (
            <PasswordLoginStep
              compact
              displayPhone={flow.displayPhone}
              loading={flow.loggingIn}
              onSubmit={flow.handleLogin}
              onChangePhone={flow.changePhone}
            />
          )}
        </div>
      </Modal>

      <OtpVerificationModal
        open={flow.otpModalOpen}
        displayPhone={flow.displayPhone}
        loading={flow.verifyingOtp}
        resendLoading={flow.sendingOtp}
        onClose={() => flow.setOtpModalOpen(false)}
        onVerify={flow.handleVerifyOtp}
        onResend={flow.handleResendOtp}
        onChangePhone={flow.changePhone}
      />
    </>
  );
}
