import { parsePhoneNumberFromString } from "libphonenumber-js/min";

export const placements = [
  "header",
  "hero",
  "assessment",
  "service",
  "guide",
  "footer",
] as const;
export type Placement = (typeof placements)[number];
export type RequestData = {
  email: string;
  phone: string;
  placement: Placement;
  id: string;
};
export function validateContact(email: string, phone: string) {
  const address = email.trim();
  const number =
    phone.length < 50
      ? parsePhoneNumberFromString(phone, {
          defaultCountry: "US",
          extract: false,
        })
      : undefined;
  const errors: { email?: string; phone?: string } = {};
  if (
    address.length > 254 ||
    !/^[^\s<>,;@"\\]+@[^\s<>,;@"\\]+\.[a-zA-Z]{2,}$/.test(address) ||
    /[\x00-\x1f\x7f]/.test(email)
  )
    errors.email = "Enter an email address like you@firm.com.";
  if (!number?.isPossible() || number.ext || !/^[+()0-9 .-]+$/.test(phone))
    errors.phone =
      "Enter a phone number with area code. Include + and the country code outside the US.";
  return { errors, email: address, phone: number?.number.toString() ?? "" };
}
export function parseRequest(input: unknown): RequestData | null {
  if (
    !input ||
    typeof input !== "object" ||
    Object.keys(input).sort().join() !== "email,id,phone,placement"
  )
    return null;
  const { email, phone, id, placement } = input as RequestData;
  if (
    typeof email !== "string" ||
    typeof phone !== "string" ||
    typeof id !== "string" ||
    !placements.includes(placement) ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      id,
    )
  )
    return null;
  const checked = validateContact(email, phone);
  return Object.keys(checked.errors).length
    ? null
    : { email: checked.email, phone: checked.phone, placement, id };
}
