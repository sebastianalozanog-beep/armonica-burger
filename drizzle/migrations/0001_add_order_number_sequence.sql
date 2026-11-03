CREATE SEQUENCE public.order_number_seq START 1;

ALTER TABLE public.orders ADD COLUMN order_number integer;

WITH numbered AS (
  SELECT id, row_number() OVER (ORDER BY created_at, id) AS rn
  FROM public.orders
)
UPDATE public.orders o
SET order_number = n.rn
FROM numbered n
WHERE o.id = n.id;

SELECT setval('public.order_number_seq', (SELECT COALESCE(MAX(order_number), 0) + 1 FROM public.orders), false);

ALTER TABLE public.orders ALTER COLUMN order_number SET DEFAULT nextval('public.order_number_seq');
ALTER TABLE public.orders ALTER COLUMN order_number SET NOT NULL;
ALTER TABLE public.orders ADD CONSTRAINT orders_order_number_key UNIQUE (order_number);
ALTER SEQUENCE public.order_number_seq OWNED BY public.orders.order_number;

COMMENT ON COLUMN public.orders.order_number IS 'Número consecutivo visible del pedido (#A0001, #A0002, ...). Nunca se reutiliza.';