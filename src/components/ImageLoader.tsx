import React, { useState, useEffect } from 'react';
import { Image, Loader, CheckCircle, AlertCircle } from 'lucide-react';

interface ImageMetrics {
  name: string;
  loadTime: number;
  size: string;
  cacheHit: boolean;
  error?: string;
}

interface ImageLoaderProps {
  onImageLoaded: (metrics: ImageMetrics) => void;
  autoLoadTrigger?: number;
}

export const ImageLoader: React.FC<ImageLoaderProps> = ({ onImageLoaded, autoLoadTrigger }) => {
  const [images, setImages] = useState<ImageMetrics[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  
  // Auto-carregar quando o trigger mudar
  useEffect(() => {
    if (autoLoadTrigger && autoLoadTrigger > 0) {
      loadAllImages();
    }
  }, [autoLoadTrigger]);

  const imageList = [
    { name: 'small-simple.svg', size: '400x300', complexity: '20 elementos' },
    { name: 'medium-complex.svg', size: '800x600', complexity: '50 elementos' },
    { name: 'large-very-complex.svg', size: '1200x900', complexity: '100 elementos' },
    { name: 'huge-extreme.svg', size: '1600x1200', complexity: '200 elementos' },
    { name: 'massive-insane.svg', size: '2000x1500', complexity: '300 elementos' },
    { name: 'ultra-heavy.svg', size: '2400x1800', complexity: '500 elementos' },
    { name: 'mega-heavy.svg', size: '3000x2000', complexity: '800 elementos' },
    { name: 'giga-heavy.svg', size: '3600x2400', complexity: '1000 elementos' }
  ];

  const loadImage = async (imageName: string) => {
    const startTime = performance.now();
    setCurrentImage(imageName);

    return new Promise<ImageMetrics>((resolve) => {
      const img = new window.Image();
      
      img.onload = () => {
        const endTime = performance.now();
        const loadTime = endTime - startTime;
        
        // Verificar se veio do cache (loadTime muito baixo indica cache)
        const cacheHit = loadTime < 10;
        
        const metrics: ImageMetrics = {
          name: imageName,
          loadTime,
          size: imageList.find(img => img.name === imageName)?.size || 'unknown',
          cacheHit
        };
        
        resolve(metrics);
      };
      
      img.onerror = () => {
        const endTime = performance.now();
        const loadTime = endTime - startTime;
        
        resolve({
          name: imageName,
          loadTime,
          size: imageList.find(img => img.name === imageName)?.size || 'unknown',
          cacheHit: false,
          error: 'Erro ao carregar imagem'
        });
      };
      
      // Adicionar timestamp para evitar cache em primeira carga
      const timestamp = Date.now();
      img.src = `/images/${imageName}?t=${timestamp}`;
    });
  };

  const loadAllImages = async () => {
    setLoading(true);
    setImages([]);
    setCurrentImage(null);

    const results: ImageMetrics[] = [];
    
    for (const image of imageList) {
      const metrics = await loadImage(image.name);
      results.push(metrics);
      setImages([...results]);
      onImageLoaded(metrics);
      
      // Pequena pausa entre carregamentos para melhor visualização
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    setLoading(false);
    setCurrentImage(null);
  };

  const getStatusIcon = (image: ImageMetrics) => {
    if (image.error) {
      return <AlertCircle size={16} color="#ef4444" />;
    }
    if (image.cacheHit) {
      return <CheckCircle size={16} color="#10b981" />;
    }
    return <Image size={16} color="#3b82f6" />;
  };

  const getStatusColor = (image: ImageMetrics) => {
    if (image.error) return '#ef4444';
    if (image.cacheHit) return '#10b981';
    return '#3b82f6';
  };

  return (
    <div style={{
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px'
      }}>
        <div>
          <h3 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#ffffff',
            margin: '0 0 4px 0'
          }}>
            Carregamento de Imagens
          </h3>
          <p style={{
            fontSize: '14px',
            color: '#94a3b8',
            margin: '0'
          }}>
            Teste de cache com imagens complexas de diferentes tamanhos
          </p>
        </div>
        
        <button
          onClick={loadAllImages}
          disabled={loading}
          style={{
            padding: '12px 24px',
            backgroundColor: loading ? 'rgba(59, 130, 246, 0.5)' : 'rgba(59, 130, 246, 1)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s ease'
          }}
        >
          {loading ? (
            <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
          ) : (
            <Image size={16} />
          )}
          {loading ? 'Carregando...' : 'Carregar Imagens'}
        </button>
      </div>

      {/* Lista de imagens */}
      <div style={{
        display: 'grid',
        gap: '12px'
      }}>
        {imageList.map((image) => {
          const loadedImage = images.find(img => img.name === image.name);
          const isCurrent = currentImage === image.name;
          
          return (
            <div
              key={image.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                backgroundColor: isCurrent 
                  ? 'rgba(59, 130, 246, 0.1)' 
                  : loadedImage 
                    ? 'rgba(255, 255, 255, 0.05)' 
                    : 'rgba(255, 255, 255, 0.02)',
                borderRadius: '8px',
                border: isCurrent 
                  ? '1px solid rgba(59, 130, 246, 0.3)' 
                  : '1px solid rgba(255, 255, 255, 0.1)',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                {isCurrent ? (
                  <Loader size={20} style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  getStatusIcon(loadedImage || { name: image.name, loadTime: 0, size: image.size, cacheHit: false })
                )}
                
                <div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#ffffff',
                    marginBottom: '2px'
                  }}>
                    {image.name.replace('.svg', '')}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#94a3b8'
                  }}>
                    {image.size} • {image.complexity}
                  </div>
                </div>
              </div>
              
              <div style={{
                textAlign: 'right'
              }}>
                {loadedImage ? (
                  <>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: getStatusColor(loadedImage),
                      marginBottom: '2px'
                    }}>
                      {loadedImage.loadTime.toFixed(1)}ms
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: loadedImage.cacheHit ? '#10b981' : '#3b82f6'
                    }}>
                      {loadedImage.cacheHit ? 'Cache Hit' : 'Network'}
                    </div>
                  </>
                ) : (
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    {isCurrent ? 'Carregando...' : 'Não carregada'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Estatísticas */}
      {images.length > 0 && (
        <div style={{
          marginTop: '20px',
          padding: '16px',
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '16px',
            textAlign: 'center'
          }}>
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#ffffff',
                marginBottom: '4px'
              }}>
                {images.length}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                Imagens
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#10b981',
                marginBottom: '4px'
              }}>
                {images.filter(img => img.cacheHit).length}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                Cache Hits
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#3b82f6',
                marginBottom: '4px'
              }}>
                {images.filter(img => !img.cacheHit).length}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                Network
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#f59e0b',
                marginBottom: '4px'
              }}>
                {(images.reduce((acc, img) => acc + img.loadTime, 0) / images.length).toFixed(1)}ms
              </div>
              <div style={{
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                Tempo Médio
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
