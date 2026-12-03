import { envs } from "~/config/envs";
import { cloud_api_sender } from "./cloud_api";
import type { whatsapp_sender } from "./types";
import { twilio_sender } from "./twilio";
import { wa_me_sender } from "./wa_me";

const senders: Record<"wa_me" | "cloud_api" | "twilio", whatsapp_sender> = {
  wa_me: wa_me_sender,
  cloud_api: cloud_api_sender,
  twilio: twilio_sender,
};

export const whatsapp = senders[envs.whatsapp_provider];

export type {
  whatsapp_channel,
  whatsapp_message,
  whatsapp_send_result,
  whatsapp_sender,
} from "./types";
