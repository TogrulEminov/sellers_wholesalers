export const brand = {
  dark: "#161412",
  darker: "#0C0B0A",
  primary: "#D4962A",
  primaryHover: "#B97F1E",
  primaryLight: "#E8B85B",
  success: "#2E7D5A",
  cream: "#FAF7F2",
  surface: "#FFFFFF",
  sand: "#F3ECE1",
  text: "#161412",
  muted: "#7C7267",
  border: "#E7DFD3",
} as const;

export const antdTheme = {
  token: {
    colorPrimary: brand.primary,
    colorPrimaryHover: brand.primaryHover,
    colorSuccess: brand.success,
    colorInfo: brand.dark,
    colorText: brand.text,
    colorBgContainer: brand.surface,
    colorBgLayout: brand.cream,
    colorBorder: brand.border,
    borderRadius: 10,
    fontFamily: 'var(--font-dm-sans), "DM Sans", Inter, system-ui, sans-serif',
    colorLink: brand.primary,
    colorLinkHover: brand.primaryHover,
  },
  components: {
    Button: {
      primaryShadow: "none",
      primaryColor: brand.dark,
      controlHeight: 40,
    },
    Select: {
      controlHeight: 40,
      borderRadius: 10,
    },
    Input: {
      controlHeight: 42,
      borderRadius: 10,
    },
    Dropdown: {
      controlItemBgHover: brand.sand,
    },
    Pagination: {
      itemActiveBg: brand.dark,
      colorPrimary: brand.primary,
    },
    Checkbox: {
      colorPrimary: brand.primary,
    },
  },
};
