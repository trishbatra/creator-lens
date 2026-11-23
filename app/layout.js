import './globals.css';
import CustomCursor from '@/components/ui/CustomCursor';

export const metadata = { title: 'CreatorLens' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('theme')==='light')document.documentElement.setAttribute('data-theme','light');}catch(e){}})();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Grotesk:wght@400;500;600;700&family=Outfit:wght@300;400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <CustomCursor />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              function initScrollReveal() {
                var els = document.querySelectorAll('[data-animate]');
                if (!els.length) { setTimeout(initScrollReveal, 200); return; }
                var observer = new IntersectionObserver(function(entries) {
                  entries.forEach(function(e) {
                    if (e.isIntersecting) { e.target.classList.add('is-visible'); observer.unobserve(e.target); }
                  });
                }, { threshold: 0.08 });
                els.forEach(function(el) {
                  el.classList.add('will-animate');
                  observer.observe(el);
                });
              }
              if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', function() { setTimeout(initScrollReveal, 50); });
              } else {
                setTimeout(initScrollReveal, 50);
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
