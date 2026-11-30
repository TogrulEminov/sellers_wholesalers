"use client";

import { useCallback } from "react";
import { Button, Form, Input, type InputRef } from "antd";
import { FaPhoneAlt } from "react-icons/fa";
import {
  DEFAULT_PHONE_PLACEHOLDER,
  getAntdNativeInput,
  usePhoneMask,
} from "@/helper/phonevalidation";

interface Props {
  loading?: boolean;
  onSubmit: (phone: string) => void;
  compact?: boolean;
}

export default function PhoneLoginStep({
  loading,
  onSubmit,
  compact = false,
}: Props) {
  const [form] = Form.useForm<{ phone: string }>();
  const phoneValue = Form.useWatch("phone", form);

  const handleAccept = useCallback(
    (maskedValue: string) => {
      form.setFieldValue("phone", maskedValue);
    },
    [form],
  );

  const setMaskRef = usePhoneMask(phoneValue, handleAccept);

  const attachMask = useCallback(
    (instance: InputRef | null) => {
      if (!instance) {
        setMaskRef(null);
        return;
      }
      const nativeInput = getAntdNativeInput(instance);
      if (nativeInput) {
        setMaskRef(nativeInput);
      }
    },
    [setMaskRef],
  );

  return (
    <div>
      <div className={compact ? "mb-5" : "mb-8"}>
        <h1
          className={`font-bold text-brand-dark ${compact ? "text-xl mb-1" : "text-2xl mb-2"}`}
        >
          Daxil ol
        </h1>
        <p className="text-gray-500 text-sm">
          Qeydiyyatda olan telefon nömrənizi daxil edin
        </p>
      </div>

      <Form form={form} layout="vertical" onFinish={(v) => onSubmit(v.phone)}>
        <Form.Item
          name="phone"
          label="Telefon nömrəsi"
          rules={[
            { required: true, message: "Telefon nömrəsi tələb olunur" },
            {
              validator: (_, value) => {
                if (!value) return Promise.resolve();
                const digits = String(value).replace(/\D/g, "");
                if (digits.length >= 9) return Promise.resolve();
                return Promise.reject(
                  new Error("Düzgün telefon nömrəsi daxil edin"),
                );
              },
            },
          ]}
        >
          <Input
            ref={attachMask}
            size="large"
            type="tel"
            placeholder={DEFAULT_PHONE_PLACEHOLDER}
            prefix={<FaPhoneAlt className="text-brand-gold" />}
            className="h-12 rounded-lg"
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={loading}
          className="h-12 rounded-lg font-semibold bg-brand-gold hover:bg-brand-copper! border-none"
        >
          Davam et
        </Button>
      </Form>
    </div>
  );
}
