import { companyLogoDataUri, getCompanyLogoDataUri, getCompanyLogoPngDataUrl } from "./companyBrand";
import { userPreferenceKey } from "./userPreferences";

afterEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

test("company logos are selected per signed-in account", () => {
  const first = { email: "first@example.com" };
  const second = { email: "second@example.com" };
  const logo = "data:image/png;base64,YWJj";
  localStorage.setItem(userPreferenceKey(first, "logo"), logo);
  localStorage.setItem("user", JSON.stringify(first));
  expect(getCompanyLogoDataUri()).toBe(logo);
  expect(getCompanyLogoDataUri(second)).toBe(companyLogoDataUri);
});

test("PDF logo conversion preserves aspect ratio inside the document canvas", async () => {
  const drawImage = jest.fn();
  const toDataURL = jest.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/png;base64,test");
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage });
  let image;
  jest.spyOn(window, "Image").mockImplementation(() => {
    image = { width: 100, height: 100 };
    return image;
  });
  const result = getCompanyLogoPngDataUrl();
  image.onload();
  await expect(result).resolves.toBe("data:image/png;base64,test");
  expect(drawImage).toHaveBeenCalledWith(image, 400, 0, 240, 240);
  expect(toDataURL).toHaveBeenCalledWith("image/png");
});
