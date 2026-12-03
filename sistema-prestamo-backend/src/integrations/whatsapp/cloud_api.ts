import { envs } from "~/config/envs";
import type { whatsapp_sender } from "./types";
import { build_wa_me_link, to_digits } from "./wa_me";

type cloud_api_response = {
  messages?: { id?: string }[];
  error?: { message?: string };
};

export const cloud_api_sender: whatsapp_sender = {
  channel: "cloud_api",
  build_link: build_wa_me_link,
  send: async ({ phone, body }) => {
    const token = envs.whatsapp_access_token;
    const phone_id = envs.whatsapp_phone_id;

    if (!token || !phone_id) {
      throw new Error("WhatsApp Cloud API no tiene credenciales configuradas.");
    }

    const response = await fetch(
      `https://graph.facebook.com/${envs.whatsapp_api_version}/${phone_id}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: to_digits(phone),
          type: "text",
          text: { body },
        }),
      },
    );

    const data = (await response.json()) as cloud_api_response;

    if (!response.ok) {
      throw new Error(
        data.error?.message ??
          `WhatsApp Cloud API respondió ${response.status}.`,
      );
    }

    return {
      channel: "cloud_api",
      provider_id: data.messages?.[0]?.id,
    };
  },
};
