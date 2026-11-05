# Roadmap — Actualización Armónica Burguer

Prioridad retomada: conectar catálogo/pedidos reales, panel privado y cancelaciones; conservar personalizador de perros y no publicar.

## Rediseño del menú — 5 noviembre
- [ ] Unificar tarjetas y corregir estilos desde su origen, sin modificar datos ni funcionalidades.
- [ ] Verificar escritorio y celulares de 390 y 360 px; conservar dos columnas móviles.
- [ ] Verificar acciones existentes y compilación; no publicar.

## Continuación 2 noviembre
- [x] Autorizar armonicaburguer@gmail.com y verificar lectura/edición permitidas y roles protegidos.
- [x] Verificar fotografías originales: 24 productos cargan; cinco adicionales originales disponibles.
- [x] Incorporar iconos sociales conservando los destinos existentes.
- [x] Verificar hamburguesas (ingredientes, adicionales, variante triple, Escape, reinicio) y perros en móvil.
- [x] Optimizar navegación, fotos y legibilidad móvil; recomendaciones ocupan fila completa.
- [ ] Pedido/cancelación reales: el usuario eligió realizar personalmente esta prueba; no crear registros ficticios.

## Continuación 4 noviembre — alcance solicitado
- [x] Mostrar consecutivo existente en panel, seguimiento y WhatsApp.
- [x] Rediseñar tarjetas administrativas sin cambiar acciones ni datos.
- [x] Mostrar recomendaciones de bebidas con foto, nombre, presentación y precio.
- [x] Verificar únicamente los cambios nuevos en escritorio y móvil; no publicar.

Verificación 4 noviembre: consecutivo de un pedido existente visible en panel autenticado; 29 tarjetas administrativas, fotografías cargadas y sin desbordamiento a 1280 y 390 px. Recomendaciones muestran fotos, presentación y precio reales; agregar bebida actualiza el carrito. Sin errores de navegador y compilación exitosa. Tres pruebas nuevas de formato pasan; no se repitió la batería anterior. El seguimiento y WhatsApp usan el consecutivo devuelto por los servicios existentes; falta comprobar esos dos resultados con el próximo pedido real del usuario, sin crear registros de prueba ni enviar mensajes.

## Frontend (sitio actual)
- [x] 1. Eliminar «EL MENÚ» del header (revisión de anclas pendiente)
- [x] 2. Redes sociales: iconos de Instagram y TikTok con enlaces existentes
- [ ] 3. Compra: agregar sin salir del menú (no abrir drawer automáticamente), toast de confirmación, sin duplicados, carrito visible
- [x] 4. Personalizador de hamburguesas implementado y comprobado
- [x] 5. Sugerencias de bebidas sin abrir carrito, corregidas en móvil
- [x] 7. Imágenes móviles: centrado, proporción, lazy loading
- [x] 8. Revisión de esta continuación: 13 pruebas + compilación + Playwright

## Backend (Lovable Cloud)
- [x] Activar Lovable Cloud
- [x] Migración: tablas products/categories/orders/order_items/cancellation_requests/user_roles/profiles + grants + RLS + has_role; catálogo real guardado
- [x] Pantalla de acceso y registro con confirmación; redirección privada verificada
- [x] Autorizar cuenta real del administrador y verificar permisos
- [ ] 6. Panel admin: CRUD productos (nombre, desc, precio, foto, activar/desactivar, eliminar, categorías) + gestión de pedidos (estados: pendiente, en preparación, entregado)
- [ ] 9. Cancelaciones: botón «Solicitar cancelación» con motivo + confirmación; admin acepta/rechaza; no cancelar pedidos en preparación/entregados
- [x] Registro de pedidos con precios validados y enlace WhatsApp posterior implementado
- [ ] Verificar registro y cancelación reales de extremo a extremo sin introducir datos ficticios

## Entrega
- [ ] Resumen final: implementado, pendiente, configuraciones externas, errores, estado desktop/móvil
- [x] NO publicar el sitio

Estado: compilación exitosa; 13 pruebas pasan. Acceso administrativo autenticado y actualización sin cambio de valor verificados; modificación de roles bloqueada. Las 24 fotos de productos cargan, cinco adicionales originales disponibles. Hamburguesas, triple carne, perros calientes e iconos externos verificados; sin errores de navegador. El usuario realizará personalmente el pedido y cancelación reales. Subida directa de fotografías sigue pendiente del alcance anterior (panel acepta dirección); CRUD destructivo y revisión de un pedido real no ejecutados. No publicado.
