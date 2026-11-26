import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const imagesDirectory = fileURLToPath(
  new URL("../../public/images/", import.meta.url)
);

export const DEFAULT_LOGO = "placeholder-logo.png";

// Retrieve available organization logo files
export const getAvailableOrganizationLogos = () => {
  return readdirSync(imagesDirectory, {
    withFileTypes: true,
  })
    .filter(
      (file) =>
        file.isFile() &&
        /^[a-zA-Z0-9_-]+-logo\.(png|jpg|jpeg|webp)$/i.test(file.name)
    )
    .map((file) => file.name)
    .sort();
};

// Return a valid organization logo or the default image
export const resolveOrganizationLogo = (filename) => {
  const availableLogos = getAvailableOrganizationLogos();

  return availableLogos.includes(filename)
    ? filename
    : DEFAULT_LOGO;
};