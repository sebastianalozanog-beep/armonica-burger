# Roadmap — Actualización Armónica Burguer

Prioridad retomada: conectar catálogo/pedidos reales, panel privado y cancelaciones; conservar personalizador de perros y no publicar.

## Frontend (sitio actual)
- [ ] 1. Navegación: eliminar «EL MENÚ» duplicado del header; verificar anclas
- [ ] 2. Redes sociales: logotipos oficiales de Instagram y TikTok con enlaces actuales
- [ ] 3. Compra: agregar sin salir del menú (no abrir drawer automáticamente), toast de confirmación, sin duplicados, carrito visible
- [ ] 4. Personalización de hamburguesas: ingredientes por producto (desde descripciones), quitar sin costo, adicionales con costo, precio en vivo, reflejo en carrito y WhatsApp
- [ ] 5. Recomendaciones: sugerir toppings/bebidas al agregar hamburguesa, sin interrumpir
- [ ] 7. Imágenes móviles: corregir recortes, centrado, proporción, lazy loading
- [ ] 8. Revisión general y pruebas (vitest + build + Playwright)

## Backend (Lovable Cloud)
- [x] Activar Lovable Cloud
- [x] Migración: tablas products/categories/orders/order_items/cancellation_requests/user_roles/profiles + grants + RLS + has_role; catálogo real guardado
- [ ] Autenticación admin (email/password habilitado; faltan pantalla de acceso y cuenta autorizada)
- [ ] 6. Panel admin: CRUD productos (nombre, desc, precio, foto, activar/desactivar, eliminar, categorías) + gestión de pedidos (estados: pendiente, en preparación, entregado)
- [ ] 9. Cancelaciones: botón «Solicitar cancelación» con motivo + confirmación; admin acepta/rechaza; no cancelar pedidos en preparación/entregados
- [ ] Guardar pedidos en DB al enviar por WhatsApp

## Entrega
- [ ] Resumen final: implementado, pendiente, configuraciones externas, errores, estado desktop/móvil
- [ ] NO publicar el sitio
