import React from 'react';

interface RainbowBorderMarkerProps {
  size?: number;
  hasGoogleIcon?: boolean;
  selected?: boolean;
}

export const RainbowBorderMarker: React.FC<RainbowBorderMarkerProps> = ({
  size = 40,
  hasGoogleIcon = false,
  selected = false
}) => {
  const borderWidth = selected ? 4 : 3;
  const innerSize = size - (borderWidth * 2);

  return (
    <div
      className="rainbow-border-marker"
      style={{
        width: size,
        height: size,
        position: 'relative',
        background: 'conic-gradient(from 0deg, #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080, #ff0000)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        animation: selected ? 'rainbow-pulse 2s infinite' : 'rainbow-rotate 4s linear infinite'
      }}
    >
      {hasGoogleIcon ? (
        // Ícone do Google Maps no centro com fundo branco
        <div
          style={{
            width: innerSize,
            height: innerSize,
            backgroundColor: 'white',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: innerSize * 0.6,
            color: '#EA4335'
          }}
        >
          📍
        </div>
      ) : (
        // Apenas a borda rainbow
        <div
          style={{
            width: innerSize,
            height: innerSize,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            backdropFilter: 'blur(4px)',
            border: '2px solid rgba(255, 255, 255, 0.3)'
          }}
        />
      )}
    </div>
  );
};

// CSS para as animações
export const rainbowMarkerStyles = `
@keyframes rainbow-rotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes rainbow-pulse {
  0%, 100% { 
    transform: scale(1) rotate(0deg); 
    box-shadow: 0 0 20px rgba(255, 255, 255, 0.8);
  }
  50% { 
    transform: scale(1.1) rotate(180deg); 
    box-shadow: 0 0 30px rgba(255, 255, 255, 1);
  }
}

.rainbow-border-marker {
  cursor: pointer;
  transition: all 0.3s ease;
}

.rainbow-border-marker:hover {
  transform: scale(1.05);
  filter: brightness(1.2);
}
`;