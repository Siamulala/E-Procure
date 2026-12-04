import { userPreferenceKey } from "./userPreferences";

const companyLogoSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="120" viewBox="0 0 520 120">
  <path d="M37 33h44v11H49v12h29v11H49v20h-12z" fill="#172554"/>
  <path d="M88 33h-6v10h6c10 0 16 6 16 15s-6 15-16 15h-6v14h6c18 0 29-11 29-29S106 33 88 33z" fill="#38bdf8"/>
  <text x="142" y="63" fill="#0f172a" font-family="Arial, Helvetica, sans-serif" font-size="39" font-weight="700">Easy-Procure</text>
  <text x="145" y="91" fill="#475569" font-family="Arial, Helvetica, sans-serif" font-size="15" letter-spacing="2">PROCUREMENT &amp; INVENTORY</text>
</svg>`;

export const companyLogoDataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(companyLogoSvg)}`;

// Transparent 1x1 placeholder so non-admin screens never flash the default logo.
const blankLogoDataUri = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

export function getCompanyLogoDataUri(user) {
  const account = user || (typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("user") || "null") : null);
  const isValidLogo = (value) => typeof value === "string" && /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(value);

  // The signed-in account's own uploaded company logo always wins for that
  // account's documents, even when a system-wide logo is configured.
  const key = account ? userPreferenceKey(account, "logo") : null;
  const accountLogo = key && typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
  if (isValidLogo(accountLogo)) {
    return accountLogo;
  }

  // Then the shared company profile logo set by a Company Admin. This is what
  // appears in the header of printed, shared, and downloaded documents.
  const companyLogo = typeof window !== "undefined" ? window.localStorage.getItem("companyLogo") : null;
  if (isValidLogo(companyLogo)) {
    return companyLogo;
  }

  // Then fall back to the system-wide company logo (set by a System Admin).
  const systemLogo = typeof window !== "undefined" ? window.localStorage.getItem("systemCompanyLogo") : null;
  if (isValidLogo(systemLogo)) {
    return systemLogo;
  }

  // Fall back to any company logo saved on this browser (e.g. set by an admin).
  // This lets pre-login screens (like the login card) show the company logo
  // instead of the default when there is no signed-in user context yet.
  if (typeof window !== "undefined") {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const storageKey = window.localStorage.key(index);
      if (!storageKey || !storageKey.startsWith("user-logo:")) continue;
      const candidate = window.localStorage.getItem(storageKey);
      if (isValidLogo(candidate)) {
        return candidate;
      }
    }
  }

  // Only System Admins fall back to the default product logo. Everyone else
  // gets a transparent placeholder so the default logo is never shown.
  if (account?.role === "System Admin") {
    return companyLogoDataUri;
  }
  return blankLogoDataUri;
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

export function setCompanyLogo(logoDataUri) {
  if (typeof window !== "undefined") {
    if (logoDataUri) {
      window.localStorage.setItem("companyLogo", logoDataUri);
    } else {
      window.localStorage.removeItem("companyLogo");
    }
  }
}

export function getCompanyName() {
  const details = getCompanyDetails();
  return details.name || "Easy-Procure";
}

export async function addWatermarkToCanvas(canvas, companyName = getCompanyName()) {
  const context = canvas.getContext("2d");
  if (!context) return;
  
  const width = canvas.width;
  const height = canvas.height;
  
  context.save();
  context.globalAlpha = 0.08;
  context.fillStyle = "#0f172a";
  context.font = `bold ${Math.max(24, Math.min(width, height) / 12)}px Arial, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.translate(width / 2, height / 2);
  context.rotate(-Math.PI / 6);
  context.fillText(companyName, 0, 0);
  context.restore();
}

export async function addWatermarkToPdf(pdf, companyName = getCompanyName()) {
  const pageCount = pdf.getNumberOfPages();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(Math.max(36, Math.min(pageWidth, pageHeight) / 10));
  pdf.setTextColor(15, 23, 42, 0.08);
  
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.text(companyName, pageWidth / 2, pageHeight / 2, {
      angle: -30,
      align: "center",
      baseline: "middle",
    });
  }
}

