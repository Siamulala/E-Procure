export const THEMES = [
  { value: "blue", label: "Blue", surface: "#eff6ff" },
  { value: "navy", label: "Dark blue", surface: "#eaf1fb" },
  { value: "green", label: "Green", surface: "#ecfdf5" },
  { value: "purple", label: "Purple", surface: "#faf5ff" },
  { value: "teal", label: "Teal", surface: "#f0fdfa" },
  { value: "orange", label: "Orange", surface: "#fff7ed" },
  { value: "red", label: "Red", surface: "#fef2f2" },
  { value: "pink", label: "Pink", surface: "#fdf2f8" },
  { value: "slate", label: "Slate", surface: "#f1f5f9" },
  { value: "white", label: "White", surface: "#ffffff" },
  { value: "cream", label: "Cream", surface: "#fffef9" },
];

export const getTheme = (value) => THEMES.find((theme) => theme.value === value) || THEMES.find((theme) => theme.value === "white") || THEMES[0];

const rgb = (color) => [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16));
const luminance = (channels) => channels.map((channel) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);

export const chartColor = (color, surface) => {
  const background = luminance(rgb(surface));
  const original = rgb(color);
  for (let step = 0; step <= 100; step += 1) {
    const channels = original.map((channel) => Math.round(channel * (1 - step / 100)));
    const foreground = luminance(channels);
    if ((background + 0.05) / (foreground + 0.05) >= 3) {
      return step === 0 ? color : `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
    }
  }
  return "#000000";
};
