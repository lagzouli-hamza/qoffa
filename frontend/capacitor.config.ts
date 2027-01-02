import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ma.qoffa.app",
  appName: "Qoffa",
  webDir: "dist",
  backgroundColor: "#ffc83d",
  plugins: {
    // Icônes sombres ou claires selon le thème du téléphone, comme l'en-tête.
    SystemBars: { style: "DEFAULT" },
  },
};

export default config;
