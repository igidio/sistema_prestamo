import { envs } from "~/config/envs";
import { whatsapp } from "~/integrations/whatsapp";

const recipient = envs.whatsapp_test_recipient;

if (!recipient) {
  console.error(
    "Falta WHATSAPP_TEST_RECIPIENT: configura el número verificado en Meta.",
  );
  process.exit(1);
}

const body =
  "Mensaje de prueba de Sistema de Préstamos. Si lo recibes, WhatsApp está configurado.";

try {
  if (whatsapp.channel === "wa_me") {
    console.log(whatsapp.build_link({ phone: recipient, body }));
  } else {
    const result = await whatsapp.send({ phone: recipient, body });

    console.log(
      `Enviado por ${result.channel}${result.provider_id ? ` (${result.provider_id})` : ""}.`,
    );
  }
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "No se pudo enviar la prueba.",
  );
  process.exit(1);
}
