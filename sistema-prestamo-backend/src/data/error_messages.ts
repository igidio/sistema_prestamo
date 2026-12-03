export const error_messages = {
  validation: "Los datos enviados no son válidos.",
  not_found: "Recurso no encontrado.",
  unauthorized: "Debes iniciar sesión para continuar.",
  forbidden: "No tienes permiso para realizar esta acción.",
  invalid_credentials: "Usuario o contraseña incorrectos.",
  user_disabled: "La cuenta está deshabilitada. Contacta a un administrador.",
  user_not_found: "Usuario no encontrado.",
  invalid_refresh: "La sesión expiró. Inicia sesión nuevamente.",
  invalid_reset: "El enlace de recuperación no es válido o venció.",
  invalid_invitation: "La invitación no es válida o venció.",
  invitation_used: "La invitación ya fue utilizada.",
  invitation_revoked: "La invitación fue anulada.",
  invitation_exists: "Ya hay una invitación pendiente para ese correo.",
  email_taken: "Ya existe una cuenta con ese correo.",
  username_taken: "Ya existe una cuenta con ese nombre de usuario.",
  ci_taken: "Ya existe una persona con ese carnet.",
  slug_taken: "Ya existe un tipo de garantía con ese nombre.",
  rate_overlap: "El tramo se solapa con otro del mismo tipo.",
  rate_in_use:
    "El tipo tiene préstamos vigentes; deshabilita el tramo en lugar de anularlo.",
  invalid_rate_range: "El plazo mínimo no puede superar al máximo.",
  type_has_dependencies:
    "El tipo tiene préstamos, garantías o tramos asociados; solo se puede deshabilitar.",
  customer_exists: "La persona ya está registrada como cliente.",
  customer_has_loans:
    "El cliente tiene préstamos registrados; solo se puede desactivar.",
  customer_has_references:
    "El cliente tiene referencias registradas; anúlalas antes de darlo de baja.",
  reference_exists: "Esa persona ya es referencia de este cliente.",
  reference_self: "Un cliente no puede ser referencia de sí mismo.",
  ci_change_requires_admin:
    "Solo un administrador puede cambiar el carnet de un cliente con préstamos.",
  customer_inactive: "El cliente está deshabilitado para préstamos nuevos.",
  customer_overdue:
    "El cliente tiene un préstamo vencido; solo un administrador puede continuar.",
  type_inactive: "El tipo de garantía está deshabilitado.",
  rate_not_found: "No hay un tramo de tasa para el plazo elegido.",
  amount_exceeds_max: "El monto supera el techo del tipo de garantía.",
  amount_exceeds_appraisal:
    "El monto supera el porcentaje permitido del avalúo.",
  collateral_required: "Registra al menos una garantía.",
  collateral_not_found: "La garantía no existe.",
  collateral_not_editable: "La garantía ya fue devuelta o rematada.",
  collateral_photo_required: "Registra al menos una foto de la garantía.",
  collateral_photo_not_found: "La foto no existe.",
  collateral_balance_pending:
    "La garantía no se puede devolver con saldo pendiente.",
  collateral_status_invalid: "La garantía no permite ese cambio de estado.",
  invalid_photo: "La foto debe ser JPG, PNG o WebP de hasta 5 MB.",
  loan_has_payments: "El préstamo tiene pagos registrados; no se puede anular.",
  invalid_due_date: "La fecha límite no puede ser anterior al inicio.",
  loan_not_payable: "El préstamo no está disponible para cobros.",
  payment_exceeds_balance: "El monto supera el saldo con mora.",
  full_settlement_incomplete:
    "La cancelación total debe cubrir el saldo completo.",
  waiver_exceeds_late_fee: "La condonación supera la mora pendiente.",
  payment_not_found: "El cobro no existe.",
  notification_not_found: "La notificación no existe.",
  notification_not_pending:
    "Solo se puede cancelar una notificación pendiente.",
  notification_no_phone: "El cliente no tiene un teléfono registrado.",
  notification_manual_invalid:
    "El evento manual no tiene los datos necesarios.",
  invalid_date_range: "La fecha inicial no puede ser posterior a la final.",
  last_admin: "No se puede dejar el sistema sin un administrador activo.",
  self_role: "No puedes cambiar tu propio rol.",
  self_deactivate: "No puedes desactivar tu propia cuenta.",
  user_has_movements:
    "El usuario tiene préstamos o pagos registrados; solo se puede desactivar.",
  wrong_password: "La contraseña actual es incorrecta.",
  password_updated: "Contraseña actualizada.",
  forgot_sent:
    "Si el correo existe, recibirás un enlace para restablecer la contraseña.",
  database_unreachable: "No se pudo conectar con la base de datos.",
  database_error: "Ocurrió un error en la base de datos.",
  internal_error: "Ocurrió un error inesperado.",
  whatsapp_send_failed: "No se pudo enviar la notificación de WhatsApp.",
};
