import React from 'react';

export interface Banner320x50AdProps {
  className?: string;
  showLabel?: boolean;
  loading?: 'lazy' | 'eager';
}

export const Banner320x50Ad: React.FC<Banner320x50AdProps> = ({
  className = '',
  showLabel = true,
  loading = 'lazy',
}) => {
  const adHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      width: 320px;
      height: 50px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: transparent;
      overflow: hidden;
    }
  </style>
</head>
<body>
  <script type="text/javascript">
    atOptions = {
      'key' : '9f6b827cfa05aa4dad32773ba64ff559',
      'format' : 'iframe',
      'height' : 50,
      'width' : 320,
      'params' : {}
    };
  </script>
  <script type="text/javascript" src="https://www.highrevenueformat.com/9f6b827cfa05aa4dad32773ba64ff559/invoke.js"></script>
</body>
</html>`;

  return (
    <section
      aria-label="Mobile Advertisement"
      className={`mx-auto my-4 flex w-full max-w-full flex-col items-center justify-center overflow-hidden px-2 ${className}`}
    >
      {showLabel && (
        <span className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          Advertisement
        </span>
      )}
      <div
        className="flex items-center justify-center overflow-hidden transition-all"
        style={{
          width: '320px',
          height: '50px',
          maxWidth: '100%',
        }}
      >
        <iframe
          title="Advertisement 320x50"
          width={320}
          height={50}
          loading={loading}
          style={{
            width: '320px',
            height: '50px',
            maxWidth: '100%',
            border: 'none',
            overflow: 'hidden',
            backgroundColor: 'transparent',
          }}
          scrolling="no"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
          referrerPolicy="no-referrer-when-downgrade"
          srcDoc={adHtml}
        />
      </div>
    </section>
  );
};
