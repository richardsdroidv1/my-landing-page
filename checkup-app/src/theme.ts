export type Theme = {
  text: {
    primary: string;
    secondary: string;
    accent: string;
    success: string;
    warning: string;
    danger: string;
    onPrimary: string;
  };
  bg: { base: string; subtle: string };
  border: { default: string; strong: string; weak: string };
  fill: { accent: string; accentSubtle: string; primary: string };
  dataviz: { categorical: [string, string, string] };
};

export const theme: Theme = {
  text: {
    primary: "#171714",
    secondary: "rgba(23,23,20,.62)",
    accent: "#171714",
    success: "#3f5340",
    warning: "#8a6a2f",
    danger: "#8a3f32",
    onPrimary: "#f4f1eb",
  },
  bg: {
    base: "#f4f1eb",
    subtle: "#faf7f2",
  },
  border: {
    default: "rgba(23,23,20,.10)",
    strong: "rgba(23,23,20,.22)",
    weak: "rgba(23,23,20,.08)",
  },
  fill: {
    accent: "#171714",
    accentSubtle: "rgba(23,23,20,.06)",
    primary: "#171714",
  },
  dataviz: {
    categorical: ["#3f5340", "#8a6a2f", "#8a3f32"],
  },
};
