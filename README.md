# 🚀 LoadTime Lab - PWA Cache Performance Analyzer

Laboratório interativo que demonstra **visualmente** o impacto de diferentes estratégias de cache em Progressive Web Apps.

## 🎯 Objetivo

Demonstrar a redução de **95-98% no tempo de carregamento** e **100% de economia de banda** através de cache PWA.

---

## ✨ Funcionalidades

### 💰 Card de Economia (Destaque)
- ⚡ Tempo economizado por carregamento
- 💾 Banda economizada (MB não transferidos)
- 🌱 CO₂ evitado (~0.5g por MB)
- 💵 Custo economizado
- 📊 Projeção para 1.000 usuários/dia

### 🎯 5 Estratégias de Cache

1. **🟣 HTTP Cache** - Navegador/CDN (~10ms)
2. **🟢 Service Worker** - Cache Storage (~20ms)
3. **🔵 IndexedDB** - Dados normalizados (~5ms)
4. **🟡 Memory (LRU)** - Cache em memória (~0ms)
5. **🔴 localStorage** - Baseline e métricas

### 📊 Recursos para Teste

- **data.json**: 30.1MB (20.000 produtos)
- **Imagens SVG**: 8 imagens (~460KB total)
- **APIs Públicas**: 5 endpoints (~165KB)
- **Total em cache**: ~31MB

---

## 🚀 Como Usar

### Instalação
```bash
npm install
```

### Desenvolvimento
```bash
npm run dev
# Acesse: http://localhost:5173
```

### Teste do Cache

1. **Limpe os caches** (botão vermelho)
2. **Aguarde carregamento** automático (baseline - SEM CACHE 🐢)
   - Tempo: ~5-8 segundos
   - Banda: 31MB transferidos
3. **Clique "Atualizar App (com cache)"** (botão azul)
4. **Veja a diferença** (COM CACHE 🚀)
   - Tempo: ~150-500ms
   - Banda: 0MB transferidos
5. **Compare no gráfico**: Barras vermelhas vs verdes

---

## 📊 Comparação Visual

### Primeira Visita (Baseline)
```
TTFB:          12ms
DCL:           88ms
Data (30MB):  4500ms
APIs:         1200ms
Imagens:       800ms
────────────────────
TOTAL:        6600ms 🔴 LENTO
Banda:        31.3MB 📡 NETWORK
```

### Segunda Visita (Cache)
```
TTFB:          12ms
DCL:           88ms
Data (30MB):   120ms
APIs:           50ms
Imagens:        80ms
────────────────────
TOTAL:         350ms 🟢 RÁPIDO
Banda:         0MB 💚 CACHE
```

**Melhoria: 94% de redução!**

---

## 🔬 Detecção de Cache

```typescript
// HTTP Cache / Service Worker
transferSize === 0 && decodedBodySize > 0

// Memory
loadTime < 5ms

// IndexedDB
fonte explícita + loadTime < 50ms
```

---

## 🌍 Impacto Real

### 1.000 usuários/dia
- ⏱️ 1.5-2h economizadas/dia
- 💾 31GB de banda economizada/dia
- 🌱 15.5kg CO₂ evitados/dia
- 💵 $90/mês economizados em CDN

---

## 🏗️ Stack

- Vite 5.0+ + React 18 + TypeScript
- vite-plugin-pwa (Workbox)
- Recharts (gráficos)
- Lucide React (ícones)
- idb (IndexedDB)

---

## 📚 Aprendizados

### Por que Cache Importa?

1. **UX**: Carregamento instantâneo
2. **Performance**: 95-98% de redução
3. **Economia**: Banda e custos
4. **Sustentabilidade**: Menos CO₂

### Analogias

- **HTTP Cache**: Cópia xerox
- **Service Worker**: Assistente pessoal
- **IndexedDB**: Arquivo organizado
- **Memory**: Memória de curto prazo
- **localStorage**: Post-it

---

**Desenvolvido para demonstrar o poder do cache PWA 🚀**

*Vite + React + TypeScript + Workbox + idb + Recharts*
