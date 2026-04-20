import { useEffect, useRef, useState, MouseEvent } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { GameEngine, GameState } from './game/GameEngine';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [gameState, setGameState] = useState<GameState>({
    distance: 0,
    gameStatus: 'play',
  });

  useEffect(() => {
    // Check orientation and resize engine
    const handleResize = () => {
      setIsPortrait(window.innerHeight > window.innerWidth && window.innerWidth < 1024);
      engineRef.current?.handleResize();
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    if (containerRef.current && !engineRef.current) {
      engineRef.current = new GameEngine(containerRef.current, (state) => {
        setGameState(prev => ({
          ...prev,
          ...state
        }));
      });
    }

    // Keyboard controls
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleInteraction();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      engineRef.current?.dispose();
    };
  }, []);

  const handleInteraction = () => {
    if (!isStarted) {
      startFullScreen();
      setIsStarted(true);
    }
    engineRef.current?.handleInteraction();
  };

  const toggleSound = (e: MouseEvent) => {
    e.stopPropagation();
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    engineRef.current?.setMute(newMuted);
  };

  const startFullScreen = async () => {
    try {
      const doc = document.documentElement as any;
      if (doc.requestFullscreen) {
        await doc.requestFullscreen();
      } else if (doc.webkitRequestFullscreen) {
        await doc.webkitRequestFullscreen();
      }
      
      // Orientation lock
      const screenAny = window.screen as any;
      if (screenAny.orientation && screenAny.orientation.lock) {
        await screenAny.orientation.lock('landscape');
      }
    } catch (err) {
      console.warn('Fullscreen/Orientation lock failed:', err);
    }
  };

  return (
    <div 
      className="relative w-full h-full select-none cursor-pointer overflow-hidden font-voltaire bg-[#dbe6e6]"
      onMouseDown={handleInteraction}
      onTouchStart={(e) => {
        // Only prevent default if we are interacting with the game canvas
        // to avoid blocking UI elements
        if (e.target === containerRef.current || (e.target as HTMLElement).closest('#world')) {
          e.preventDefault();
        }
        handleInteraction();
      }}
    >
      <div id="world" ref={containerRef} className="absolute inset-0 z-0 bg-[#dbe6e6]" />

      {/* Sound Toggle */}
      <button 
        onClick={toggleSound}
        className="absolute top-6 right-6 z-50 p-3 bg-white/20 hover:bg-white/40 rounded-full transition-colors pointer-events-auto"
        aria-label={isMuted ? "Unmute" : "Mute"}
      >
        {isMuted ? (
          <VolumeX className="w-6 h-6 text-[#dc5f45]" />
        ) : (
          <Volume2 className="w-6 h-6 text-[#dc5f45]" />
        )}
      </button>

      {/* Start Screen */}
      {!isStarted && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#dbe6e6]/80 backdrop-blur-sm transition-opacity duration-300">
          <div className="text-[#dc5f45] text-6xl font-bold uppercase mb-8 animate-bounce">
            Ready?
          </div>
          <button 
            className="px-12 py-4 bg-[#7abf8e] text-white text-2xl uppercase font-bold rounded-full shadow-lg hover:bg-[#5f9042] active:scale-95 transition-all"
            onClick={(e) => {
              e.stopPropagation();
              handleInteraction();
            }}
          >
            Start Game
          </button>
          <p className="mt-8 text-[#544027] text-sm uppercase opacity-60">
            Spacebar or Click to jump
          </p>
        </div>
      )}

      {/* Orientation Warning Overlay */}
      {isPortrait && (
        <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-[#151619] text-white p-8 text-center">
          <div className="w-24 h-24 mb-6 border-4 border-white rounded-xl animate-[spin_3s_linear_infinite] flex items-center justify-center">
             <div className="w-16 h-1 bg-white rotate-90" />
          </div>
          <h2 className="text-3xl font-bold uppercase mb-4">Please Rotate Device</h2>
          <p className="text-[#8E9299]">This game is best experienced in landscape mode.</p>
        </div>
      )}

      {/* Game Over UI */}
      <div 
        className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-500 transform
          ${(gameState.gameStatus === 'gameOver' || gameState.gameStatus === 'readyToReplay') 
            ? 'opacity-100 scale-100 translate-y-0' 
            : 'opacity-0 scale-90 -translate-y-10'}`}
      >
        <h1 className="text-[120px] font-bold uppercase text-[#ffc5a2] text-center leading-none drop-shadow-sm">
          Game Over
        </h1>
      </div>

      {/* Distance Score */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
        <div className="text-[#ffa873] text-xs uppercase tracking-[2px] mb-1">
          distance
        </div>
        <div className="text-[#dc5f45] text-4xl uppercase font-bold tabular-nums">
          {gameState.distance.toString().padStart(3, '0')}
        </div>
      </div>

      {/* HUD Info */}
      <div className="absolute bottom-12 w-full flex flex-col items-center gap-4 pointer-events-none">
        <div className="text-[#dc5f45] text-lg uppercase tracking-wider text-center px-4">
          Click or Space to jump <span className="text-[#5f9042]">— Grab the carrots / avoid the hedgehogs</span>
        </div>
        
        <div className="text-[#544027] text-[10px] uppercase tracking-wide opacity-60">
          Run Bunny &middot; Cross-Platform Optimized
        </div>
      </div>
    </div>
  );
}
