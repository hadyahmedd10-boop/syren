import { WHATSAPP_LINK, WHATSAPP_MESSAGE, WHATSAPP_NUMBER, waLink } from "@/config/whatsapp";

export const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/syrentravel",
  // Derived from the single WhatsApp config — never hard-code the number again.
  whatsapp: waLink(),
  linkedin: "https://www.linkedin.com/company/syren-travel",
  email: "info@syrentravel.com",
};

export { WHATSAPP_MESSAGE, WHATSAPP_LINK, WHATSAPP_NUMBER };

export const SOCIAL_EVENTS = {
  whatsapp: "cta_whatsapp_click",
  instagram: "cta_instagram_click",
  linkedin: "cta_linkedin_click",
  email: "cta_email_click",
};
