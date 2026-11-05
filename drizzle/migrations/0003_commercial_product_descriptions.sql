DO $$
DECLARE
  updated_count integer;
BEGIN
  UPDATE public.products AS product
  SET description = content.description
  FROM (
  VALUES
    ('clasica', 'Una hamburguesa hecha para disfrutar cada bocado. Su blend de carne se combina con queso fundido, tocineta crocante, vegetales frescos, cebolla encurtida y nuestras salsas, creando una mezcla de sabores irresistible.'),
    ('dorada', 'El crunch de los aros de cebolla dorados se encuentra con el blend de carne, doble queso y tocineta. Vegetales y salsas completan una hamburguesa llena de textura.'),
    ('tropico', 'Una combinación dulce y especiada: blend de carne con piña glaseada en salsa de pimienta, queso y tocineta, junto a vegetales, cebolla encurtida y salsas.'),
    ('soprana', 'El blend de carne y el pecho de res en birria se unen con queso, vegetales frescos, cebolla encurtida y salsas para un bocado lleno de sabor.'),
    ('oliva', 'Dos proteínas con mucho carácter: blend de pollo apanado y pecho de res en birria, acompañados de queso, tocineta, vegetales, cebolla encurtida y salsas.'),
    ('tradicional', 'Una mezcla abundante de blend de carne y pecho de res en birria, con huevito frito y platanito maduro. Queso, tocineta, vegetales, cebolla encurtida y salsas redondean cada bocado.'),
    ('brutal', 'La costilla de cerdo ahumada y el triple queso llevan esta hamburguesa a otro nivel, junto al blend de carne, tocineta, vegetales, cebolla encurtida y salsas.'),
    ('carnivora', 'Una combinación de blend de carne y blend de pollo apanado con tocineta, vegetales, cebolla encurtida y salsas. El antojo perfecto para quienes buscan dos proteínas en un mismo bocado.'),
    ('desgranado-clasico', 'Papitas salteadas con chorizo o salchicha a elección, cubiertas con queso y salsas. Un clásico para disfrutar sin complicaciones.'),
    ('nativo', 'Papitas salteadas con chorizo o salchicha a elección, pecho de res en birria, maíz tierno y madurito. La tocineta, el queso y las salsas completan una mezcla generosa.'),
    ('salvaje', 'Costilla de cerdo ahumada y aros de cebolla se suman a las papitas salteadas con chorizo o salchicha a elección. Tocineta, queso y salsas le dan el toque final.'),
    ('armonico', 'Para compartir: papitas salteadas con doble chorizo o salchicha, doble pecho de res en birria y costilla de cerdo ahumada. Doble tocineta, maíz tierno, maduro, queso y salsas hacen cada porción contundente.'),
    ('supremo', 'Una patacona con pecho de res en birria y maíz tierno, acompañados de queso, tocineta y rípido para sumar sabor y textura en cada bocado.'),
    ('picante', 'El jalapeño aporta su toque a esta patacona con pecho de res en birria, maíz tierno, queso, rípido y tocineta: una combinación sabrosa con un punto picante.'),
    ('perrito-clasico', 'Pan y salchicha con el contraste de la cebolla encurtida, queso y salsas. Un perro caliente clásico para disfrutar a cualquier hora.'),
    ('coca-cola-400', 'Acompaña tu antojo con una Coca-Cola de 400 ml, el complemento perfecto para disfrutar cada bocado.'),
    ('coca-cola-15', 'Comparte tu comida con una Coca-Cola de 1.5 litros, una presentación pensada para disfrutar en familia o con amigos.'),
    ('ginger-400', 'El carácter de Ginger Schweppes en una botella de 400 ml, una opción refrescante para acompañar tu comida.'),
    ('ginger-15', 'Ginger Schweppes en presentación de 1.5 litros para acompañar la mesa y compartir durante la comida.'),
    ('quatro-400', 'Disfruta QUATRO en su presentación de 400 ml, una bebida para sumar a tu comida y completar el antojo.'),
    ('quatro-15', 'QUATRO de 1.5 litros: una presentación para acompañar la comida y compartir con los tuyos.'),
    ('agua-brisa', 'Agua Brisa de 600 ml, una alternativa ligera para acompañar tu comida.'),
    ('agua-gas-brisa', 'Agua con gas Brisa de 600 ml, con burbujas para acompañar tu comida de una manera diferente.'),
    ('soda-schweppes', 'Soda Schweppes de 400 ml, una bebida con burbujas para completar tu comida.')
  ) AS content(id, description)
  WHERE product.id = content.id;

  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count <> 24 THEN
    RAISE EXCEPTION 'Expected 24 product descriptions to update, updated %', updated_count;
  END IF;
END $$;
