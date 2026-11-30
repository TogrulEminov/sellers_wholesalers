"use client";

import { useEffect, type ReactNode } from "react";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider, App as AntdApp } from "antd";
import { antdTheme } from "@/data/theme";
import { registerAntdFeedback } from "@/utils/antdFeedback";

function AntdFeedbackBridge() {
  const { message, modal, notification } = AntdApp.useApp();

  useEffect(() => {
    registerAntdFeedback({ message, modal, notification });
  }, [message, modal, notification]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider theme={antdTheme}>
        <AntdApp>
          <AntdFeedbackBridge />
          {children}
        </AntdApp>
      </ConfigProvider>
    </AntdRegistry>
  );
}

export default AppProviders;
