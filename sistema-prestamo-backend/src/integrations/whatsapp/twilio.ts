import { envs } from "~/config/envs";
import type { whatsapp_sender } from "./types";
import { build_wa_me_link, to_digits } from "./wa_me";

type twilio_response = {
  sid?: string;
  message?: string;
};

const as_whatsapp_address = (value: string) =>
  value.startsWith("whatsapp:") ? value : `whatsapp:${value}`;

export const twilio_sender: whatsapp_sender = {
  channel: "twilio",
  build_link: build_wa_me_link,
  send: async ({ phone, body }) => {
    const sid = envs.twilio_account_sid;
    const token = envs.twilio_auth_token;
    const from = envs.twilio_whatsapp_from;

    if (!sid || !token || !from) {
      throw new Error("Twilio no tiene credenciales configuradas.");
    }

    const payload = new URLSearchParams({
      From: as_whatsapp_address(from),
      To: `whatsapp:+${to_digits(phone)}`,
      Body: body,
    });

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: payload.toString(),
      },
    );

    const data = (await response.json()) as twilio_response;

    if (!response.ok) {
      throw new Error(data.message ?? `Twilio respondió ${response.status}.`);
    }

    return {
      channel: "twilio",
      provider_id: data.sid,
    };
  },
};
