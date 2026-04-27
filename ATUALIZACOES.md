# Diário de mudanças do projeto Prism

## 2025-09-29
- Ajustado `src/app.ts` para importar os tipos do Express (`Request`, `Response`, `NextFunction`) separadamente e resolver o erro de compilação no middleware de erro.

## 2025-09-30
- Implementado fluxo de criação de usuário no backend (`User` model, validações Zod, serviço com hash de senha e rota `POST /api/usuarios`).
- Adicionada integração no frontend com modal de cadastro, persistência local básica e chamada ao novo endpoint.
- Atualizados estilos da página de perfil para refletir o fluxo de onboarding.
- Adicionada busca textual e filtros combinados no endpoint `GET /api/lugares` para suportar exploração no mapa.
- Reestruturada a página do mapa com filtros, lista de resultados, painel detalhado, cadastro de novos locais e envio de avaliações.
- Integrado feedback visual e preenchimento automático de coordenadas ao clicar no mapa.
- Liberada navegação livre pelo mapa com filtros por área visível (bounding box) e suporte a antimeridiano na API.
- Criados controles de mapa para foco automático, geolocalização e filtragem dinâmica conforme a área explorada.
- Adicionado seletor de coordenadas com mapa interativo dentro do modal de cadastro de lugares.

## 2025-10-04
- Migrado mapa principal do frontend de Leaflet para Google Maps JavaScript API com carregamento dinâmico.
- Mantido suporte a filtros, carregamento de lugares internos e sobreposição de sugestões do Google Places na nova implementação.
- Atualizado modal de cadastro para selecionar coordenadas usando Google Maps e removido pacote `react-leaflet` do projeto.
- Criados arquivos `.env.example` no frontend e backend para documentar as novas chaves `VITE_GOOGLE_MAPS_API_KEY` e `GOOGLE_PLACES_API_KEY`.
