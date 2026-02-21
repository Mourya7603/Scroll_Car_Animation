import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

const HeroSection = () => {
  const sectionRef = useRef(null);
  const carRef = useRef(null);
  const roadRef = useRef(null);
  const roadTextRef = useRef(null);
  const boxesRef = useRef([]);
  const percentageRefs = useRef([]);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const car = carRef.current;
      const road = roadRef.current;
      const roadText = roadTextRef.current;
      const box1 = boxesRef.current[0];
      const box2 = boxesRef.current[1];
      const box3 = boxesRef.current[2];
      const box4 = boxesRef.current[3];

      // Calculate scroll distance
      const maxScroll = window.innerHeight * 4;
      
      // Calculate road width
      const roadWidth = window.innerWidth;
      const carWidth = 220;
      const startX = 50;
      const endX = (roadWidth - carWidth - 50) * 0.85;

      // Create the "WELCOME ITZFIZZ" text on the road
      const welcomeText = "WELCOME ITZFIZZ";
      roadText.innerHTML = '';
      roadText.style.display = 'flex';
      roadText.style.justifyContent = 'center';
      roadText.style.alignItems = 'center';
      roadText.style.width = '100%';
      roadText.style.height = '100%';
      roadText.style.padding = '0 10px';
      roadText.style.position = 'relative';
      roadText.style.zIndex = '20';
      roadText.style.gap = '1px';
      roadText.style.letterSpacing = '-2px';
      
      // Split text into individual letters
      welcomeText.split('').forEach((char) => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.className = 'text-white font-black inline-block';
        span.style.fontSize = 'clamp(2.5rem, 6vw, 5rem)';
        span.style.fontFamily = 'Arial Black, sans-serif';
        span.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8), 0 0 20px rgba(59,130,246,0.8)';
        span.style.opacity = '0';
        span.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        span.style.position = 'relative';
        span.style.zIndex = '25';
        span.style.transform = 'scale(0.8)';
        span.style.margin = '0 -2px';
        span.style.padding = '0 1px';
        
        roadText.appendChild(span);
      });

      // Kill existing ScrollTrigger instances
      ScrollTrigger.getAll().forEach(st => st.kill());

      // Create scroll trigger
      ScrollTrigger.create({
        trigger: document.body,
        start: "top top",
        end: `+=${maxScroll}`,
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          // Update progress
          const progress = Math.min(1, Math.max(0, self.progress));
          setScrollProgress(progress);
          
          // Calculate car position
          const carX = startX + (progress * (endX - startX));
          gsap.set(car, { x: carX });
          
          // Calculate car's center position
          const carCenterX = carX + carWidth / 2;
          
          // Update road gradient
          const roadProgress = (carX - startX) / (endX - startX);
          gsap.set(road, { 
            background: `linear-gradient(90deg, 
              #1e3a8a 0%, 
              #1e3a8a ${roadProgress * 100}%, 
              #1f2937 ${roadProgress * 100}%, 
              #1f2937 100%)`
          });
          
          // Get all the letters
          const letters = roadText.children;
          const totalLetters = letters.length;
          
          // Calculate text container width
          const textContainerWidth = roadText.offsetWidth;
          const letterWidth = textContainerWidth / totalLetters;
          
          // Last Z indices
          const lastZIndex = 14;
          const secondLastZIndex = 13;
          
          Array.from(letters).forEach((letter, index) => {
            // Calculate letter position
            const letterCenterX = (index * letterWidth) + (letterWidth / 2);
            
            // Calculate reveal threshold - FIXED: Need to reveal based on car position AND progress
            const revealThreshold = carCenterX - 30;
            
            // FIXED: Better logic for letter visibility
            // Letter should be visible if:
            // 1. Car has passed it (revealThreshold > letterCenterX), OR
            // 2. Progress is near the end (progress > 0.98), OR
            // 3. It's one of the last two Z's and progress is high enough
            // BUT should be hidden when progress is very low (at start)
            
            // Special handling for last two Z's
            if (index === lastZIndex || index === secondLastZIndex) {
              if (progress > 0.85) {
                const zProgress = Math.min(1, (progress - 0.85) / 0.15);
                letter.style.opacity = zProgress.toString();
                letter.style.transform = `scale(${0.8 + (zProgress * 0.2)})`;
              } else {
                letter.style.opacity = '0';
                letter.style.transform = 'scale(0.8)';
              }
            } else {
              // For all other letters
              // At very beginning (progress < 0.05), hide ALL letters
              if (progress < 0.05) {
                letter.style.opacity = '0';
                letter.style.transform = 'scale(0.8)';
              }
              // Show letter if car has passed it OR we're at the end
              else if (revealThreshold > letterCenterX || progress > 0.98) {
                letter.style.opacity = '1';
                letter.style.transform = 'scale(1)';
              } 
              // Hide letter if car hasn't reached it yet
              else {
                letter.style.opacity = '0';
                letter.style.transform = 'scale(0.8)';
              }
            }
          });

          // Box animations
          if (progress > 0.15) {
            gsap.to(box1, { opacity: 1, y: 0, duration: 0.3 });
            gsap.to(percentageRefs.current[0], { opacity: 1, scale: 1, duration: 0.3 });
          } else if (progress < 0.1) {
            gsap.to(box1, { opacity: 0, y: 20, duration: 0.3 });
            gsap.to(percentageRefs.current[0], { opacity: 0, scale: 0.8, duration: 0.3 });
          }
          
          if (progress > 0.35) {
            gsap.to(box2, { opacity: 1, y: 0, duration: 0.3 });
            gsap.to(percentageRefs.current[1], { opacity: 1, scale: 1, duration: 0.3 });
          } else if (progress < 0.3) {
            gsap.to(box2, { opacity: 0, y: 20, duration: 0.3 });
            gsap.to(percentageRefs.current[1], { opacity: 0, scale: 0.8, duration: 0.3 });
          }
          
          if (progress > 0.55) {
            gsap.to(box3, { opacity: 1, y: 0, duration: 0.3 });
            gsap.to(percentageRefs.current[2], { opacity: 1, scale: 1, duration: 0.3 });
          } else if (progress < 0.5) {
            gsap.to(box3, { opacity: 0, y: 20, duration: 0.3 });
            gsap.to(percentageRefs.current[2], { opacity: 0, scale: 0.8, duration: 0.3 });
          }
          
          if (progress > 0.75) {
            gsap.to(box4, { opacity: 1, y: 0, duration: 0.3 });
            gsap.to(percentageRefs.current[3], { opacity: 1, scale: 1, duration: 0.3 });
          } else if (progress < 0.7) {
            gsap.to(box4, { opacity: 0, y: 20, duration: 0.3 });
            gsap.to(percentageRefs.current[3], { opacity: 0, scale: 0.8, duration: 0.3 });
          }
        },
        onLeave: () => {
          setScrollProgress(1);
          const letters = roadText.children;
          Array.from(letters).forEach(letter => {
            letter.style.opacity = '1';
            letter.style.transform = 'scale(1)';
          });
        },
        onLeaveBack: () => {
          // FIXED: When scrolling back to the top, hide all letters
          setScrollProgress(0);
          const letters = roadText.children;
          Array.from(letters).forEach(letter => {
            letter.style.opacity = '0';
            letter.style.transform = 'scale(0.8)';
          });
        }
      });

      // Initial states
      gsap.set([box1, box2, box3, box4], { opacity: 0, y: 20 });
      gsap.set(percentageRefs.current, { opacity: 0, scale: 0.8 });
      gsap.set(car, { x: startX });
      gsap.set(road, { background: 'linear-gradient(90deg, #1f2937 0%, #1f2937 100%)' });

      // Handle resize
      window.addEventListener('resize', () => {
        ScrollTrigger.refresh();
      });
      
      ScrollTrigger.refresh();
      
    }, sectionRef);

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach(st => st.kill());
    };
  }, []);

  return (
    <div className="relative bg-black min-h-screen overflow-x-hidden">
      {/* Fixed background */}
      <div className="fixed inset-0 bg-black z-0"></div>
      
      {/* Main section - fixed content */}
      <section 
        ref={sectionRef} 
        className="relative min-h-screen bg-black z-10"
        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh' }}
      >
        {/* Road in the middle */}
        <div className="absolute top-1/2 left-0 w-full transform -translate-y-1/2">
          <div className="relative h-48">
            {/* Road background */}
            <div 
              ref={roadRef}
              className="absolute inset-0 bg-gray-800 overflow-hidden"
              style={{ 
                boxShadow: '0 20px 40px rgba(0,0,0,0.8)',
                borderTop: '4px solid #4B5563',
                borderBottom: '4px solid #4B5563'
              }}
            >
              {/* Road texture */}
              <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
                backgroundSize: '30px 30px'
              }}></div>
              
              {/* Lane markings */}
              <div className="absolute top-1/2 left-0 w-full h-1 bg-yellow-400 transform -translate-y-1/2 opacity-80"></div>
              
              {/* Dashed lane lines */}
              <div className="absolute top-1/4 left-0 w-full" style={{ 
                borderTop: '2px dashed rgba(255,255,255,0.4)'
              }}></div>
              <div className="absolute bottom-1/4 left-0 w-full" style={{ 
                borderTop: '2px dashed rgba(255,255,255,0.4)'
              }}></div>
              
              {/* Text on road */}
              <div 
                ref={roadTextRef}
                className="absolute inset-0 flex items-center justify-center px-5 z-20"
              ></div>
            </div>
            
          </div>
        </div>

        {/* Car */}
        <div 
          ref={carRef} 
          id="car" 
          className="absolute z-30"
          style={{ 
            left: '50px',
            top: '50%',
            transform: 'translateY(-50%)'
          }}
        >
          {/* Car shadow */}
          <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-56 h-8 bg-black blur-2xl opacity-60"></div>
          
          {/* Car SVG */}
          <svg 
            width="240" 
            height="100" 
            viewBox="0 0 240 100" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 drop-shadow-2xl"
          >
            <rect x="40" y="30" width="160" height="40" rx="14" fill="#3B82F6" />
            <rect x="20" y="40" width="40" height="30" rx="10" fill="#60A5FA" />
            <rect x="180" y="40" width="40" height="30" rx="10" fill="#60A5FA" />
            <rect x="70" y="15" width="40" height="20" rx="8" fill="#BFDBFE" />
            <rect x="140" y="15" width="40" height="20" rx="8" fill="#BFDBFE" />
            <circle cx="70" cy="75" r="20" fill="#1F2937" />
            <circle cx="170" cy="75" r="20" fill="#1F2937" />
            <circle cx="70" cy="75" r="12" fill="#4B5563" />
            <circle cx="170" cy="75" r="12" fill="#4B5563" />
            <circle cx="70" cy="75" r="6" fill="#9CA3AF" />
            <circle cx="170" cy="75" r="6" fill="#9CA3AF" />
            <circle cx="35" cy="50" r="7" fill="#FCD34D" />
            <circle cx="205" cy="50" r="7" fill="#FCD34D" />
            <rect x="160" y="10" width="35" height="12" rx="6" fill="#2563EB" />
          </svg>
        </div>

        {/* Statistics Boxes */}
        <div className="absolute inset-0">
          {/* Box 1 - Top Left - 58% */}
          <div
            ref={el => boxesRef.current[0] = el}
            className="absolute top-20 left-20 max-w-md transition-all duration-500"
          >
            <div 
              ref={el => percentageRefs.current[0] = el}
              className="text-8xl md:text-9xl font-black text-white mb-4"
              style={{ textShadow: '0 0 40px rgba(59,130,246,0.7)' }}
            >
              58%
            </div>
            <div className="text-2xl md:text-3xl text-gray-300 font-light">
              Increase in pick up point use
            </div>
          </div>

          {/* Box 2 - Top Right - 27% */}
          <div
            ref={el => boxesRef.current[1] = el}
            className="absolute top-20 right-20 max-w-md text-right transition-all duration-500"
          >
            <div 
              ref={el => percentageRefs.current[1] = el}
              className="text-8xl md:text-9xl font-black text-white mb-4"
              style={{ textShadow: '0 0 40px rgba(59,130,246,0.7)' }}
            >
              27%
            </div>
            <div className="text-2xl md:text-3xl text-gray-300 font-light">
              Increase in pick up point use
            </div>
          </div>

          {/* Box 3 - Bottom Left - 23% */}
          <div
            ref={el => boxesRef.current[2] = el}
            className="absolute bottom-20 left-20 max-w-md transition-all duration-500"
          >
            <div 
              ref={el => percentageRefs.current[2] = el}
              className="text-8xl md:text-9xl font-black text-white mb-4"
              style={{ textShadow: '0 0 40px rgba(59,130,246,0.7)' }}
            >
              23%
            </div>
            <div className="text-2xl md:text-3xl text-gray-300 font-light">
              Decreased in customer phone calls
            </div>
          </div>

          {/* Box 4 - Bottom Right - 40% */}
          <div
            ref={el => boxesRef.current[3] = el}
            className="absolute bottom-20 right-20 max-w-md text-right transition-all duration-500"
          >
            <div 
              ref={el => percentageRefs.current[3] = el}
              className="text-8xl md:text-9xl font-black text-white mb-4"
              style={{ textShadow: '0 0 40px rgba(59,130,246,0.7)' }}
            >
              40%
            </div>
            <div className="text-2xl md:text-3xl text-gray-300 font-light">
              Decreased in customer phone calls
            </div>
          </div>
        </div>

        {/* Simple scroll indicator at top (only shows at 0%) */}
        {scrollProgress === 0 && (
          <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-50">
            <div className="flex flex-col items-center gap-2 text-gray-500">
              <span className="text-sm uppercase tracking-wider">↓ Scroll down ↓</span>
            </div>
          </div>
        )}
      </section>

      {/* Spacer divs */}
      <div style={{ height: '100vh', background: 'transparent' }}></div>
      <div style={{ height: '100vh', background: 'transparent' }}></div>
      <div style={{ height: '100vh', background: 'transparent' }}></div>
      <div style={{ height: '100vh', background: 'transparent' }}></div>
      <div style={{ height: '100vh', background: 'black' }}>
        <div className="text-white text-center pt-20">
          <h2 className="text-5xl font-black mb-6">✨ JOURNEY COMPLETE</h2>
          <p className="text-2xl text-gray-400 mb-4">Car stopped halfway through ZZ</p>
          <div className="text-6xl mt-12 text-blue-500 font-black tracking-[-2px]">
            WELCOME ITZFIZZ
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;