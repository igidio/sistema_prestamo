export type whatsapp_channel = "wa_me" | "cloud_api" | "twilio";

export type whatsapp_message = {
  phone: string;
  body: string;
};

export type whatsapp_send_result = {
  channel: whatsapp_channel;
  provider_id?: string;
};

export interface whatsapp_sender {
  readonly channel: whatsapp_channel;
  send(message: whatsapp_message): Promise<whatsapp_send_result>;
  build_link(message: whatsapp_message): string;
}
