export type OrderSubmissionPhase = "registration" | "post-registration";

export class OrderSubmissionError extends Error {
  readonly phase: OrderSubmissionPhase;
  readonly orderWasRegistered: boolean;
  override readonly cause: unknown;

  constructor(phase: OrderSubmissionPhase, cause: unknown) {
    super(
      phase === "registration"
        ? "No se pudo registrar el pedido. Comprueba los datos o intenta nuevamente."
        : "El pedido se registró, pero no se pudo preparar el siguiente paso.",
    );
    this.name = "OrderSubmissionError";
    this.phase = phase;
    this.orderWasRegistered = phase === "post-registration";
    this.cause = cause;
  }
}

export async function runOrderSubmission<TOrder, TFollowUp>(
  register: () => Promise<TOrder>,
  afterRegistration: (order: TOrder) => Promise<TFollowUp> | TFollowUp,
): Promise<{ order: TOrder; followUp: TFollowUp }> {
  let order: TOrder;

  try {
    order = await register();
  } catch (error) {
    throw new OrderSubmissionError("registration", error);
  }

  try {
    const followUp = await afterRegistration(order);
    return { order, followUp };
  } catch (error) {
    throw new OrderSubmissionError("post-registration", error);
  }
}
