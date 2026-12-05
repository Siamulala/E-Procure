import React from "react";
import { getCompanyLogoDataUri } from "../utils/companyBrand";

export default function CompanyLogo({ className = "" }) {
  return <img className={`company-logo ${className}`.trim()} src={getCompanyLogoDataUri()} alt="Company logo" decoding="sync" loading="eager" />;
}
