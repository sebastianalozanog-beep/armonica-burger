# Roadmap — Actualización Armónica Burguer

Prioridad retomada: conectar catálogo/pedidos reales, panel privado y cancelaciones; conservar personalizador de perros y no publicar.

## Continuación 2 noviembre
- [x] Autorizar armonicaburguer@gmail.com y verificar lectura/edición permitidas y roles protegidos.
- [x] Verificar fotografías originales: 24 productos cargan; cinco adicionales originales disponibles.
- [x] Incorporar iconos sociales conservando los destinos existentes.
- [x] Verificar hamburguesas (ingredientes, adicionales, variante triple, Escape, reinicio) y perros en móvil.
- [x] Optimizar navegación, fotos y legibilidad móvil; recomendaciones ocupan fila completa.
- [ ] Pedido/cancelación reales: el usuario eligió realizar personalmente esta prueba; no crear registros ficticios.

## Frontend (sitio actual)
- [x] 1. Eliminar «EL MENÚ» del header (revisión de anclas pendiente)
- [ ] 2. Redes sociales: logotipos oficiales de Instagram y TikTok con enlaces actuales
- [ ] 3. Compra: agregar sin salir del menú (no abrir drawer automáticamente), toast de confirmación, sin duplicados, carrito visible
- [x] 4. Personalizador de hamburguesas implementado; comprobación de interacción pendiente
- [x] 5. Sugerencias de bebidas sin abrir carrito (validación visual pendiente)
- [ ] 7. Imágenes móviles: corregir recortes, centrado, proporción, lazy loading
- [ ] 8. Revisión general y pruebas (vitest + build + Playwright)

## Backend (Lovable Cloud)
- [x] Activar Lovable Cloud
- [x] Migración: tablas products/categories/orders/order_items/cancellation_requests/user_roles/profiles + grants + RLS + has_role; catálogo real guardado
- [x] Pantalla de acceso y registro con confirmación; redirección privada verificada
- [ ] Crear y autorizar cuenta real del administrador (requiere cuenta del usuario)
- [ ] 6. Panel admin: CRUD productos (nombre, desc, precio, foto, activar/desactivar, eliminar, categorías) + gestión de pedidos (estados: pendiente, en preparación, entregado)
- [ ] 9. Cancelaciones: botón «Solicitar cancelación» con motivo + confirmación; admin acepta/rechaza; no cancelar pedidos en preparación/entregados
- [x] Registro de pedidos con precios validados y enlace WhatsApp posterior implementado
- [ ] Verificar registro y cancelación reales de extremo a extremo sin introducir datos ficticios

## Entrega
- [ ] Resumen final: implementado, pendiente, configuraciones externas, errores, estado desktop/móvil
- [x] NO publicar el sitio

Estado: compilación exitosa; 12 pruebas unitarias pasan. Panel implementado con productos, estados y revisión de cancelaciones; falta subida de fotos (solo dirección), autorización de cuenta y pruebas autenticadas. Prueba de personalizador no completada: selector de Queso agotó tiempo. Iconos y optimización móvil pendientes.
