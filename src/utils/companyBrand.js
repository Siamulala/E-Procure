import { userPreferenceKey } from "./userPreferences";

const companyLogoSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="120" viewBox="0 0 520 120">
  <rect x="2" y="2" width="116" height="116" rx="22" fill="#172554"/>
  <path d="M37 33h44v11H49v12h29v11H49v20h-12z" fill="#fff"/>
  <path d="M88 33h-6v10h6c10 0 16 6 16 15s-6 15-16 15h-6v14h6c18 0 29-11 29-29S106 33 88 33z" fill="#38bdf8"/>
  <text x="142" y="63" fill="#0f172a" font-family="Arial, Helvetica, sans-serif" font-size="39" font-weight="700">Easy-Procure</text>
  <text x="145" y="91" fill="#475569" font-family="Arial, Helvetica, sans-serif" font-size="15" letter-spacing="2">PROCUREMENT &amp; INVENTORY</text>
</svg>`;

export const companyLogoDataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(companyLogoSvg)}`;

export function getCompanyLogoDataUri(user) {
  // First, try to get the system-wide company logo (set by System Admin)
  const systemLogo = typeof window !== "undefined" ? window.localStorage.getItem("systemCompanyLogo") : null;
  if (systemLogo && /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(systemLogo)) {
    return systemLogo;
  }

  // Fall back to user-specific logo preference
  const account = user || (typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("user") || "null") : null);
  const key = account ? userPreferenceKey(account, "logo") : null;
  const logo = key && typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
  if (logo && /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(logo)) {
    return logo;
  }

  // Fall back to default logo
  return companyLogoDataUri;
}

export function getCompanyDetails() {
  const readJson = (key) => {
    if (typeof window === "undefined") return null;
    try {
      return JSON.parse(window.localStorage.getItem(key) || "null");
    } catch (error) {
      return null;
    }
  };

  const company = readJson("companyDetails");
  const user = readJson("user");
  const userCompany = user?.company || user?.companyName || user?.company?.name || null;
  const systemCompany = readJson("systemCompanyDetails");

  // Prefer the signed-in user's own company profile, then the system company,
  // and only fall back to the product name when nothing is configured.
  const source = company?.name
    ? company
    : userCompany
      ? { name: userCompany, address: "", phone: "", email: "" }
      : systemCompany?.name
        ? systemCompany
        : {};

  return {
    name: String(source.name || "").trim() || "Easy-Procure",
    address: String(source.address || "").trim(),
    phone: String(source.phone || "").trim(),
    email: String(source.email || "").trim(),
  };
}

export function getCompanyLogoPngDataUrl() {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = window.document.createElement("canvas");
      canvas.width = 1040;
      canvas.height = 240;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Could not prepare the company logo for the document."));
        return;
      }
      const scale = Math.min(canvas.width / image.width, canvas.height / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => reject(new Error("Could not load the company logo."));
    image.src = getCompanyLogoDataUri();
  });
}

export function setSystemCompanyLogo(logoDataUri) {
  if (typeof window !== "undefined") {
    if (logoDataUri) {
      window.localStorage.setItem("systemCompanyLogo", logoDataUri);
    } else {
      window.localStorage.removeItem("systemCompanyLogo");
    }
  }
}

