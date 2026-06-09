import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.finanzapp.app",
  appName: "FinanzApp",
  webDir: "dist",
  bundledWebRuntime: false,
  plugins: {
    CapacitorSQLite: {
      iosDatabaseLocation: "Library/CapacitorDatabase",
      androidDatabaseLocation: "default",
      electronDatabaseLocation: "default",
    },
  },
  server: {
    androidScheme: "https",
  },
};

export default config;
