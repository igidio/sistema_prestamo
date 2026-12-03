import type { whatsapp_message, whatsapp_sender } from "./types";

export const to_digits = (phone: string) => phone.replace(/\D/g, "");

export const build_wa_me_link = ({ phone, body }: whatsapp_message) =>
  `https://wa.me/${to_digits(phone)}?text=${encodeURIComponent(body)}`;

export const wa_me_sender: whatsapp_sender = {
  channel: "wa_me",
  build_link: build_wa_me_link,
  send: async () => {
    throw new Error("El canal wa_me no envía: utiliza build_link.");
  },
};
