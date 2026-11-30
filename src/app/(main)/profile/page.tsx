"use client";

import { useEffect, useState } from "react";
import { Button, DatePicker, Form, Input } from "antd";
import { antdMessage as message } from "@/utils/antdFeedback";
import { FiLock } from "react-icons/fi";
import dayjs, { type Dayjs } from "dayjs";
import PageHero from "@/components/Layout/PageHero";
import { AuthGuard } from "@/shared/router/AuthGuard";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  ProfileError,
  changeCustomerPassword,
  getProfileFormValues,
  saveCustomerProfile,
} from "@/services/profileService";
import { UserRole } from "@/shared/api/enums";

interface ProfileFormValues {
  name: string;
  lastName: string;
  phone: string;
  mobilePhone: string;
  birthDate?: Dayjs | null;
}

interface PasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

function ProfileContent() {
  const user = useAuthStore((state) => state.user);
  const [profileForm] = Form.useForm<ProfileFormValues>();
  const [passwordForm] = Form.useForm<PasswordFormValues>();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    const values = getProfileFormValues(user);
    profileForm.setFieldsValue({
      ...values,
      birthDate: values.birthDate ? dayjs(values.birthDate) : null,
    });
  }, [user, profileForm]);

  const handleProfileSave = async (values: ProfileFormValues) => {
    setSavingProfile(true);
    try {
      await saveCustomerProfile({
        name: values.name,
        lastName: values.lastName,
        phone: values.phone,
        mobilePhone: values.mobilePhone,
        birthDate: values.birthDate
          ? values.birthDate.format("YYYY-MM-DD")
          : null,
      });
      message.success("Profil məlumatları yeniləndi");
    } catch (error) {
      if (error instanceof ProfileError) {
        message.error(error.message);
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (values: PasswordFormValues) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error("Yeni şifrələr uyğun gəlmir");
      return;
    }

    setSavingPassword(true);
    try {
      await changeCustomerPassword(values.currentPassword, values.newPassword);
      passwordForm.resetFields();
      message.success("Şifrə uğurla dəyişdirildi");
    } catch (error) {
      if (error instanceof ProfileError) {
        message.error(error.message);
      }
    } finally {
      setSavingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <section className="min-h-screen py-8 md:py-12">
      <div className="container">
        <PageHero
          title="Hesabınızı idarə edin"
          subtitle="Şəxsi məlumatlarınızı və şifrənizi burada yeniləyin."
        />

        <div className="mb-8 pb-4 border-b border-gray-200">
          <p className="text-brand-gold text-xs font-bold uppercase tracking-[0.2em] mb-2">
            Hesab
          </p>
          <h1 className="text-2xl md:text-3xl font-bold text-brand-dark">
            Profilim
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Şəxsi məlumatlarınızı redaktə edin
          </p>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg border border-gray-200 bg-white p-5 sm:p-6">
            <h2 className="text-base font-semibold text-brand-dark mb-4">
              Hesab məlumatları
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Kod", value: user.code || "—" },
                { label: "Qrup", value: user.group || "—" },
                { label: "Filial", value: user.department || "—" },
                { label: "Valyuta", value: user.currencyCode || "AZN" },
                {
                  label: "Qiymət sinfi",
                  value: user.priceClass !== undefined ? String(user.priceClass) : "—",
                },
                {
                  label: "Status",
                  value: user.isActive ? "Aktiv" : "Deaktiv",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg bg-gray-50 border border-gray-100 px-3 py-2"
                >
                  <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">
                    {item.label}
                  </p>
                  <p className="text-sm font-medium text-brand-dark truncate">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5 sm:p-6">
            <h2 className="text-base font-semibold text-brand-dark mb-4">
              Şəxsi məlumatlar
            </h2>
            <Form
              form={profileForm}
              layout="vertical"
              onFinish={handleProfileSave}
            >
              <div className="grid sm:grid-cols-2 gap-x-4">
                <Form.Item
                  name="name"
                  label="Ad"
                  rules={[{ required: true, message: "Ad tələb olunur" }]}
                >
                  <Input size="large" className="rounded-lg" />
                </Form.Item>
                <Form.Item
                  name="lastName"
                  label="Soyad"
                  rules={[{ required: true, message: "Soyad tələb olunur" }]}
                >
                  <Input size="large" className="rounded-lg" />
                </Form.Item>
              </div>

              <div className="grid sm:grid-cols-2 gap-x-4">
                <Form.Item name="phone" label="Telefon">
                  <Input
                    size="large"
                    placeholder="+994 (55) 000-00-00"
                    className="rounded-lg"
                  />
                </Form.Item>
                <Form.Item name="mobilePhone" label="Mobil telefon">
                  <Input
                    size="large"
                    placeholder="+994 (70) 000-00-00"
                    className="rounded-lg"
                  />
                </Form.Item>
              </div>

              <Form.Item name="birthDate" label="Doğum tarixi">
                <DatePicker
                  className="w-full rounded-lg h-10"
                  format="DD.MM.YYYY"
                  placeholder="Tarix seçin"
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                loading={savingProfile}
                className="h-11 px-6 rounded-lg font-semibold bg-brand-gold hover:bg-brand-copper! border-none"
              >
                Dəyişiklikləri saxla
              </Button>
            </Form>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <FiLock className="text-brand-gold" />
              <h2 className="text-base font-semibold text-brand-dark">
                Şifrə dəyişikliyi
              </h2>
            </div>

            <Form
              form={passwordForm}
              layout="vertical"
              onFinish={handlePasswordSave}
            >
              <Form.Item
                name="currentPassword"
                label="Cari şifrə"
                rules={[{ required: true, message: "Cari şifrə tələb olunur" }]}
              >
                <Input.Password size="large" className="rounded-lg" />
              </Form.Item>
              <div className="grid sm:grid-cols-2 gap-x-4">
                <Form.Item
                  name="newPassword"
                  label="Yeni şifrə"
                  rules={[
                    { required: true, message: "Yeni şifrə tələb olunur" },
                    { min: 6, message: "Minimum 6 simvol" },
                  ]}
                >
                  <Input.Password size="large" className="rounded-lg" />
                </Form.Item>
                <Form.Item
                  name="confirmPassword"
                  label="Yeni şifrə (təkrar)"
                  rules={[
                    { required: true, message: "Təkrar şifrə tələb olunur" },
                  ]}
                >
                  <Input.Password size="large" className="rounded-lg" />
                </Form.Item>
              </div>
              <Button
                htmlType="submit"
                loading={savingPassword}
                className="h-11 px-6 rounded-lg font-semibold border-gray-200"
              >
                Şifrəni yenilə
              </Button>
            </Form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <ProfileContent />
    </AuthGuard>
  );
}
