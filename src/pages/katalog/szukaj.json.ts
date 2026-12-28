import { hasla, teksty } from '../../lib/czytelnia';
/** Teksty teczek do wyszukiwarki; pobierane dopiero, gdy czytelnik zacznie szukać. */
export const GET = () =>
  new Response(JSON.stringify(Object.fromEntries(hasla.map((h) => [h.id, teksty(h)]))), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
