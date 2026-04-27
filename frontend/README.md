# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  # Prism frontend

  Aplicação React + Vite responsável pela interface pública do Prism, incluindo o mapa interativo com dados próprios e sugestões do Google Places.

  ## Pré-requisitos

  - Node.js 20+ (use `corepack enable` se preferir pnpm)  
  - Conta no Google Cloud com as APIs **Maps JavaScript** e **Places** habilitadas

  ## Configuração rápida

  1. Instale as dependências:

     ```powershell
     npm install
     ```

  2. Copie o arquivo de exemplo de variáveis de ambiente:

     ```powershell
     Copy-Item .env.example .env.local
     ```

  3. Preencha as chaves no `.env.local`:
     - `VITE_API_URL` → URL do backend (ex.: `http://localhost:3000`)
     - `VITE_GOOGLE_MAPS_API_KEY` → chave restrita aos domínios/localhosts do front
     - Opcional: `VITE_GOOGLE_MAP_ID` caso utilize estilos de mapa no Google Cloud

  4. Garanta que o backend tenha `GOOGLE_PLACES_API_KEY` configurado (veja `server/.env.example`).

  ## Executando

  ```powershell
  npm run dev
  ```

  O Vite abrirá o projeto em `http://localhost:5173/` com recarregamento automático.

  ## Integração com Google Maps & Places

  - O mapa principal usa a **Google Maps JavaScript API** carregada via `@googlemaps/js-api-loader`.
  - Sugestões externas são obtidas pelo backend através da **Places Nearby Search API**, respeitando as políticas de exibição (dados exibidos diretamente em um mapa Google e com atribuição visível).
  - O modal de cadastro de lugares também utiliza o mapa do Google para selecionar coordenadas.
  - Restrinja as chaves: domínio para o front (`VITE_GOOGLE_MAPS_API_KEY`) e IP/VPC para o backend (`GOOGLE_PLACES_API_KEY`).

  ## Scripts úteis

  - `npm run lint` → executa ESLint
  - `npm run build` → gera build de produção (`tsc -b` + `vite build`)
  - `npm run preview` → serve o build pronto

  ## Estrutura principal

  - `src/components/PlacesMap.tsx` → mapa interativo com marcadores internos e sugestões Google
  - `src/components/PlaceFormModal.tsx` → cadastro de lugares com seletor de coordenadas
  - `src/services/placeApi.ts` → chamadas REST para locais e sugestões externas
  - `src/pages/MapPage.tsx` → página principal que orquestra filtros, lista e mapa
