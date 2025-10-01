# Instruções de Uso - LoadTime Lab

## Como testar o projeto

### 1. Instalação
```bash
npm install
```

### 2. Executar em desenvolvimento
```bash
npm run dev
```
O servidor estará disponível em `http://localhost:5173`

### 3. Testar o PWA e Cache

#### Teste "Frio vs Quente":

1. **Abra o DevTools** (F12)
2. **Vá para Application > Storage**
3. **Limpe todos os dados**:
   - Cache Storage (delete all)
   - Local Storage (delete all)
4. **Recarregue a página** - Esta é a navegação "fria"
5. **Observe as métricas** na tabela
6. **Clique em "Recarregar medido"** - Esta é a navegação "quente"
7. **Compare as diferenças** nas métricas

#### O que observar:

- **Navegação**: TTFB, DCL, Load devem ser menores na segunda visita
- **Data.json**: 
  - `fetchTime` deve ser muito menor
  - `transferSize` deve ser 0 (cache hit)
  - `cacheHit` deve mostrar "sim"

### 4. Testar offline

1. **Após a primeira visita** (com cache)
2. **Desligue a internet** ou simule offline no DevTools
3. **Recarregue a página** - Deve funcionar normalmente
4. **Teste o botão "Limpar caches"** - Remove tudo e recarrega

### 5. Build para produção

```bash
npm run build
npm run preview
```

## Arquivos importantes

- `public/data.json` (6.5MB) - Arquivo de teste para cache
- `vite.config.ts` - Configuração PWA com Workbox
- `src/metrics.ts` - Funções de medição de performance
- `src/components/MetricsTable.tsx` - Tabela comparativa

## Funcionalidades implementadas

✅ Medição de métricas de navegação (TTFB, DCL, Load)  
✅ Medição de métricas de recursos (/data.json)  
✅ Cache de app shell via precache  
✅ Runtime cache com estratégia cache-first  
✅ Comparativo entre navegações atual e anterior  
✅ Botões para recarregar medido e limpar caches  
✅ Interface responsiva com explicações  
✅ PWA funcional offline  

## Tecnologias

- **Vite** - Build tool
- **React 18** - Framework frontend  
- **TypeScript** - Tipagem estática
- **vite-plugin-pwa** - PWA com Workbox
- **Performance API** - Métricas do navegador
