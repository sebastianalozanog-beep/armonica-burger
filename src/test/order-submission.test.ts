import { describe, expect, it, vi } from "vitest";
import { OrderSubmissionError, runOrderSubmission } from "@/lib/order-submission";

describe("flujo de registro de pedidos", () => {
  it("identifica un fallo durante el registro y no ejecuta acciones posteriores", async () => {
    const register = vi.fn().mockRejectedValue(new Error("RPC unavailable"));
    const afterRegistration = vi.fn();

    await expect(runOrderSubmission(register, afterRegistration)).rejects.toMatchObject({
      name: "OrderSubmissionError",
      phase: "registration",
      orderWasRegistered: false,
    });
    expect(afterRegistration).not.toHaveBeenCalled();
  });

  it("identifica por separado un fallo posterior a un registro exitoso", async () => {
    const savedOrder = { id: "order-id" };
    const error = await runOrderSubmission(
      async () => savedOrder,
      () => { throw new Error("localStorage unavailable"); },
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(OrderSubmissionError);
    expect(error).toMatchObject({ phase: "post-registration", orderWasRegistered: true });
  });

  it("solo devuelve éxito cuando el registro y el paso posterior terminan", async () => {
    const result = await runOrderSubmission(
      async () => ({ id: "order-id" }),
      (order) => `whatsapp:${order.id}`,
    );

    expect(result).toEqual({ order: { id: "order-id" }, followUp: "whatsapp:order-id" });
  });
});
