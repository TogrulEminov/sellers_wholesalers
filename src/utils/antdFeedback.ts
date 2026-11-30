"use client";

import type { MessageInstance } from "antd/es/message/interface";
import type { ModalStaticFunctions } from "antd/es/modal/confirm";
import type { NotificationInstance } from "antd/es/notification/interface";

interface AntdFeedbackRefs {
  message: MessageInstance | null;
  modal: Omit<ModalStaticFunctions, "warn"> | null;
  notification: NotificationInstance | null;
}

const refs: AntdFeedbackRefs = {
  message: null,
  modal: null,
  notification: null,
};

export function registerAntdFeedback(instances: AntdFeedbackRefs) {
  refs.message = instances.message;
  refs.modal = instances.modal;
  refs.notification = instances.notification;
}

/**
 * Ant Design `<App>` kontekstindən gələn dinamik `message` instansiyası.
 * Statik `message.*` xəbərdarlığını tamamilə aradan qaldırır və həm React,
 * həm də Axios kimi qeyri-React modullarında işləyir.
 */
export const antdMessage = {
  success: (content: string) => refs.message?.success(content),
  error: (content: string) => refs.message?.error(content),
  info: (content: string) => refs.message?.info(content),
  warning: (content: string) => refs.message?.warning(content),
  loading: (content: string) => refs.message?.loading(content),
};

export const antdModal = {
  confirm: (config: Parameters<ModalStaticFunctions["confirm"]>[0]) =>
    refs.modal?.confirm(config),
};
